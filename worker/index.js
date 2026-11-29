// Worker Cloudflare devant l'espace /admin.
//
// - Sans session : seule une page de connexion est servie (aucun code de
//   l'application, aucun manifeste) : un visiteur ne peut ni la voir ni l'installer.
// - Connexion : le code est vérifié par l'API portfolio ; le jeton de session est
//   placé dans un cookie HttpOnly signé, jamais exposé au JavaScript.
// - Les appels de l'app passent par /admin/api/* : le Worker ajoute le jeton et la
//   clé de proxy. L'API refuse tout appel admin qui ne vient pas de ce Worker.
// - Le reste du site est servi tel quel depuis les assets statiques.

const COOKIE = 'me_adm';
const enc = new TextEncoder();

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlText = s => b64url(enc.encode(s));
const fromB64urlText = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function makeCookie(env, token, expiresAt, name = COOKIE, path = '/admin') {
  const payload = b64urlText(JSON.stringify({ t: token, e: Date.parse(expiresAt) }));
  const value = `${payload}.${await hmac(env.ADMIN_COOKIE_SECRET, `${name}|${payload}`)}`;
  const maxAge = Math.max(60, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
  return `${name}=${value}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
const clearCookie = (name = COOKIE, path = '/admin') => `${name}=; Path=${path}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

async function readSession(request, env, name = COOKIE) {
  const raw = (request.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith(`${name}=`));
  if (!raw) return null;
  const [payload, sig] = raw.slice(name.length + 1).split('.');
  if (!payload || !sig || !safeEqual(sig, await hmac(env.ADMIN_COOKIE_SECRET, `${name}|${payload}`))) return null;
  try {
    const s = JSON.parse(fromB64urlText(payload));
    return s.e > Date.now() && typeof s.t === 'string' ? s : null;
  } catch {
    return null;
  }
}

function apiHeaders(request, env, token, guestToken) {
  const h = {
    'Content-Type': 'application/json',
    'x-portfolio-proxy-key': env.PORTFOLIO_PROXY_KEY,
    'x-portfolio-client-ip': request.headers.get('CF-Connecting-IP') || '',
    'User-Agent': (request.headers.get('User-Agent') || '').slice(0, 300),
  };
  if (token) h.Authorization = `Bearer ${token}`;
  if (guestToken) h['x-guest-token'] = guestToken;
  return h;
}

const SECURITY = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function withHeaders(res, extra = {}) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries({ ...SECURITY, ...extra })) r.headers.set(k, v);
  return r;
}

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SECURITY, ...extra } });

// Requêtes qui modifient : même origine + en-tête explicite (anti-CSRF)
function sameOrigin(request, url, header = 'X-Admin') {
  const origin = request.headers.get('Origin');
  return request.headers.get(header) === '1' && (!origin || origin === url.origin);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/sejour' || path.startsWith('/sejour/')) return guest(request, env, url);
    if (path !== '/admin' && !path.startsWith('/admin/') && path !== '/admin.html') return env.ASSETS.fetch(request);

    // Anciennes adresses
    if (path === '/admin' || path === '/admin.html') return Response.redirect(`${url.origin}/admin/${url.search}`, 308);

    // ----- Connexion / déconnexion
    if (path === '/admin/login' && request.method === 'POST') {
      if (!sameOrigin(request, url)) return json({ error: 'forbidden' }, 403);
      let body;
      try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
      const r = await fetch(`${env.PORTFOLIO_API}/t/${env.PORTFOLIO_TENANT}/admin/login`, {
        method: 'POST', headers: apiHeaders(request, env), body: JSON.stringify({ code: String(body.code || '').slice(0, 20) }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return json({ error: data.error || 'server' }, r.status);
      return json({ ok: true, expires_at: data.expires_at }, 200, { 'Set-Cookie': await makeCookie(env, data.token, data.expires_at) });
    }
    const session = await readSession(request, env);
    if (path === '/admin/logout' && request.method === 'POST') {
      if (!sameOrigin(request, url)) return json({ error: 'forbidden' }, 403);
      if (session) {
        await fetch(`${env.PORTFOLIO_API}/t/${env.PORTFOLIO_TENANT}/admin/logout`, { method: 'POST', headers: apiHeaders(request, env, session.t) }).catch(() => {});
      }
      return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
    }

    // ----- Proxy API
    if (path.startsWith('/admin/api/')) {
      if (!session) return json({ error: 'session' }, 401, { 'Set-Cookie': clearCookie() });
      if (!sameOrigin(request, url)) return json({ error: 'forbidden' }, 403);
      const sub = path.slice('/admin/api/'.length);
      if (!/^[a-z0-9/-]{1,120}$/.test(sub)) return json({ error: 'not_found' }, 404);
      const init = { method: request.method, headers: apiHeaders(request, env, session.t) };
      if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.text();
      const r = await fetch(`${env.PORTFOLIO_API}/t/${env.PORTFOLIO_TENANT}/admin/${sub}${url.search}`, init);
      const extra = r.status === 401 ? { 'Set-Cookie': clearCookie() } : {};
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SECURITY, ...extra } });
    }

    // ----- Fichiers publics sans intérêt (service worker, manifeste, icônes)
    if (path === '/admin/sw.js' || path === '/admin/manifest.webmanifest' || path.startsWith('/admin/icons/')) {
      return withHeaders(await env.ASSETS.fetch(request), path === '/admin/sw.js' ? { 'Cache-Control': 'no-cache' } : {});
    }

    // ----- Application : seulement avec une session valide
    if (session) {
      const res = await env.ASSETS.fetch(request);
      const isHtml = (res.headers.get('Content-Type') || '').includes('text/html');
      return withHeaders(res, {
        'Cache-Control': isHtml ? 'no-store' : 'private, max-age=31536000, immutable',
        ...(isHtml ? { 'Content-Security-Policy': APP_CSP } : {}),
      });
    }
    if (path === '/admin/' || request.headers.get('Accept')?.includes('text/html')) return loginPage();
    return new Response('Not found', { status: 404, headers: SECURITY });
  },
};

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://itrsqfuqzatqxhlorlzc.supabase.co",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

// Page de connexion autonome : aucun lien vers le manifeste ni vers le code de l'app.
function loginPage() {
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#1A1A18">
<title>Acceso · Maison Éclat</title>
<style nonce="${nonce}">
*{box-sizing:border-box;margin:0}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#FAF8F3;color:#1A1A18;min-height:100dvh;display:grid;place-items:center;padding:24px}
main{width:100%;max-width:360px;text-align:center}.mono{width:72px;height:72px;margin:0 auto 20px;border:1px solid #C9A96E;color:#C9A96E;display:grid;place-items:center;font:2rem Georgia,serif;letter-spacing:.05em}
h1{font:500 1.9rem Georgia,serif;margin-bottom:6px}p{color:#8C8880;font-size:.92rem;line-height:1.5}
form{display:grid;gap:10px;margin-top:24px;text-align:left}label{font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:#8C8880}
input{min-height:56px;border:1px solid rgba(26,26,24,.25);border-radius:12px;background:#fff;font-size:1.35rem;letter-spacing:.18em;text-align:center;text-transform:uppercase;padding:0 12px}
button{min-height:50px;border:0;border-radius:999px;background:#1A1A18;color:#FAF8F3;font-size:1rem;font-weight:500}button:disabled{opacity:.5}
.err{background:#F6E3E0;color:#A63D32;border-radius:10px;padding:10px;font-size:.88rem}.hint{margin-top:18px;font-size:.8rem}
</style></head><body><main>
<div class="mono">ME</div><h1 id="t">Acceso privado</h1><p id="l">Reservado al equipo del hotel. Introduzca su código de acceso.</p>
<form id="f" autocomplete="off"><label for="c" id="lc">Código</label>
<input id="c" maxlength="9" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX" required>
<p class="err" id="e" hidden></p><button id="b" type="submit">Entrar</button></form>
<p class="hint" id="h">Demo NeuraWeb · neuraweb.fr</p>
</main><script nonce="${nonce}">
const T={es:["Acceso privado","Reservado al equipo del hotel. Introduzca su código de acceso.","Código","Entrar","Código no válido o caducado.","Demasiados intentos. Espere unos minutos.","Comprobando…"],
fr:["Accès privé","Réservé à l'équipe de l'hôtel. Saisissez votre code d'accès.","Code","Entrer","Code invalide ou expiré.","Trop de tentatives. Patientez quelques minutes.","Vérification…"],
en:["Private access","For hotel staff only. Enter your access code.","Code","Sign in","Invalid or expired code.","Too many attempts. Please wait a few minutes.","Checking…"],
vi:["Truy cập riêng","Chỉ dành cho nhân viên khách sạn. Nhập mã truy cập của bạn.","Mã","Vào","Mã không hợp lệ hoặc đã hết hạn.","Quá nhiều lần thử. Vui lòng đợi vài phút.","Đang kiểm tra…"]};
const L=(localStorage.getItem("me-admin-lang")||navigator.language||"es").slice(0,2),x=T[L]||T.es;document.documentElement.lang=T[L]?L:"es";
["t","l","lc","b"].forEach((id,i)=>document.getElementById(id).textContent=x[i]);
const c=document.getElementById("c"),e=document.getElementById("e"),b=document.getElementById("b");
const q=new URLSearchParams(location.search).get("code");if(q)c.value=q;
c.addEventListener("input",()=>{const r=c.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8);c.value=r.length>4?r.slice(0,4)+"-"+r.slice(4):r});
document.getElementById("f").addEventListener("submit",async ev=>{ev.preventDefault();b.disabled=true;b.textContent=x[6];e.hidden=true;
try{const r=await fetch("/admin/login",{method:"POST",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify({code:c.value})});
if(r.ok){location.replace("/admin/"+location.hash);return}const d=await r.json().catch(()=>({}));e.textContent=d.error==="rate_limited"?x[5]:x[4];}
catch{e.textContent=x[4]}e.hidden=false;b.disabled=false;b.textContent=x[3]});
</script></body></html>`;
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
      ...SECURITY,
    },
  });
}

// =========================================================================
// Espace client « Mon séjour » (/sejour/) : accès par lien personnel
// =========================================================================
const GCOOKIE = 'me_stay';
const GPATH = '/sejour';

const GUEST_CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com", "img-src 'self' data: https://itrsqfuqzatqxhlorlzc.supabase.co",
  "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'",
].join('; ');

async function guest(request, env, url) {
  const path = url.pathname;
  if (path === '/sejour') return Response.redirect(`${url.origin}/sejour/${url.search}`, 308);

  // 1) Lien personnel : /sejour/?k=JETON -> cookie, puis adresse nettoyée
  const k = url.searchParams.get('k');
  if (k && path === '/sejour/') {
    if (!/^[A-Za-z0-9_-]{20,80}$/.test(k)) return guestError(410);
    const r = await fetch(`${env.PORTFOLIO_API}/t/${env.PORTFOLIO_TENANT}/guest/login`, { method: 'POST', headers: apiHeaders(request, env, null, k) });
    if (!r.ok) return guestError(r.status === 429 ? 429 : 410);
    const d = await r.json();
    const until = new Date(Date.parse(d.valid_to) + 12 * 3600 * 1000).toISOString();
    return new Response(null, {
      status: 303,
      headers: { Location: `/sejour/${d.locale ? `?lang=${d.locale}` : ''}`, 'Set-Cookie': await makeCookie(env, k, until, GCOOKIE, GPATH), 'Cache-Control': 'no-store', ...SECURITY },
    });
  }
  const s = await readSession(request, env, GCOOKIE);

  // 2) API du séjour
  if (path.startsWith('/sejour/api/')) {
    if (!s) return json({ error: 'guest' }, 401, { 'Set-Cookie': clearCookie(GCOOKIE, GPATH) });
    if (!sameOrigin(request, url, 'X-Guest')) return json({ error: 'forbidden' }, 403);
    const sub = path.slice('/sejour/api/'.length);
    if (!/^[a-z0-9/-]{1,120}$/.test(sub)) return json({ error: 'not_found' }, 404);
    const init = { method: request.method, headers: apiHeaders(request, env, null, s.t) };
    if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.text();
    const r = await fetch(`${env.PORTFOLIO_API}/t/${env.PORTFOLIO_TENANT}/guest/${sub}${url.search}`, init);
    const extra = r.status === 401 ? { 'Set-Cookie': clearCookie(GCOOKIE, GPATH) } : {};
    return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SECURITY, ...extra } });
  }
  if (path === '/sejour/logout' && request.method === 'POST') {
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(GCOOKIE, GPATH) });
  }

  // 3) Manifeste propre à chaque client : l'app installée rouvre directement son séjour
  if (path === '/sejour/manifest.webmanifest') {
    const start = s ? `/sejour/?k=${encodeURIComponent(s.t)}` : '/sejour/';
    return new Response(JSON.stringify({
      id: '/sejour/', name: 'Maison Éclat · Mi estancia', short_name: 'Mi estancia', lang: 'es',
      start_url: start, scope: '/sejour/', display: 'standalone', orientation: 'portrait',
      background_color: '#FAF8F3', theme_color: '#1A1A18',
      icons: [
        { src: '/sejour/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/sejour/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/sejour/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'private, no-store', ...SECURITY } });
  }
  if (path === '/sejour/sw.js' || path.startsWith('/sejour/icons/')) {
    return withHeaders(await env.ASSETS.fetch(request), path === '/sejour/sw.js' ? { 'Cache-Control': 'no-cache' } : {});
  }

  // 4) Application : seulement avec un séjour valide
  if (s) {
    const res = await env.ASSETS.fetch(request);
    const isHtml = (res.headers.get('Content-Type') || '').includes('text/html');
    return withHeaders(res, {
      'Cache-Control': isHtml ? 'no-store' : 'private, max-age=31536000, immutable',
      ...(isHtml ? { 'Content-Security-Policy': GUEST_CSP } : {}),
    });
  }
  if (path === '/sejour/' || request.headers.get('Accept')?.includes('text/html')) return guestError(401);
  return new Response('Not found', { status: 404, headers: SECURITY });
}

function guestError(status) {
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1A1A18"><title>Maison Éclat · Mi estancia</title>
<style nonce="${nonce}">*{box-sizing:border-box;margin:0}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#FAF8F3;color:#1A1A18;min-height:100dvh;display:grid;place-items:center;padding:28px;text-align:center}
main{max-width:360px}.mono{width:72px;height:72px;margin:0 auto 22px;border:1px solid #C9A96E;color:#C9A96E;display:grid;place-items:center;font:2rem Georgia,serif}
h1{font:500 1.8rem Georgia,serif;margin-bottom:10px}p{color:#6b675f;line-height:1.55;font-size:.95rem}</style></head>
<body><main><div class="mono">ME</div><h1 id="t"></h1><p id="l"></p></main>
<script nonce="${nonce}">const T={es:["Enlace no disponible","Este enlace de estancia no es válido o ha caducado. Pida uno nuevo en recepción: se lo enviamos en un minuto."],
fr:["Lien indisponible","Ce lien de séjour n'est pas valide ou a expiré. Demandez-en un nouveau à la réception : nous vous l'envoyons en une minute."],
en:["Link unavailable","This stay link is invalid or has expired. Ask reception for a new one: we'll send it within a minute."],
vi:["Đường dẫn không khả dụng","Đường dẫn lưu trú này không hợp lệ hoặc đã hết hạn. Vui lòng hỏi lễ tân để nhận đường dẫn mới."]};
const x=T[(navigator.language||"es").slice(0,2)]||T.es;document.getElementById("t").textContent=x[0];document.getElementById("l").textContent=x[1];</script></body></html>`;
  return new Response(html, {
    status: status === 429 ? 429 : 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
               'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`, ...SECURITY },
  });
}
