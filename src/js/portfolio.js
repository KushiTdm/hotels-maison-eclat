// Client de l'API portfolio NeuraWeb (base de démonstration partagée).
// Le site reste utilisable sans l'API : on retombe alors sur /data.json.

export const PORTFOLIO = {
  api: import.meta.env.VITE_PORTFOLIO_API || 'https://itrsqfuqzatqxhlorlzc.supabase.co/functions/v1/portfolio',
  tenant: import.meta.env.VITE_PORTFOLIO_TENANT || 'maison-eclat',
};

const LANGS = ['fr', 'es', 'en'];

// Langue des formulaires : ?lang=es (mémorisée), sinon français.
export function siteLang() {
  const q = new URLSearchParams(location.search).get('lang');
  try {
    if (q && LANGS.includes(q)) localStorage.setItem('me-lang', q);
    const saved = localStorage.getItem('me-lang');
    if (saved && LANGS.includes(saved)) return saved;
  } catch { /* stockage indisponible */ }
  return q && LANGS.includes(q) ? q : 'fr';
}

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, token, timeout = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${PORTFOLIO.api}/t/${PORTFOLIO.tenant}/${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || 'server', res.status);
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(e.name === 'AbortError' ? 'timeout' : 'network', 0);
  } finally {
    clearTimeout(timer);
  }
}

// Données de l'hôtel : data.json (textes, expériences, avis) enrichi par
// l'API (chambres, prix, disponibilité, soins, modifications faites dans l'admin).
// Affichage immédiat : on rend d'abord les données locales (ou le catalogue mis en
// cache pendant la visite), puis on met à jour quand l'API répond.

const CACHE_KEY = () => `me-catalog-${siteLang()}`;
const CACHE_TTL = 5 * 60 * 1000;

function merge(data, cat) {
  const out = structuredClone(data);
  const base = new Map(out.rooms.map(r => [r.id, r]));
  out.rooms = cat.items
    .filter(i => i.kind === 'room')
    .map(i => {
      const r = base.get(i.slug) || {};
      const a = i.attributes || {};
      return {
        ...r,
        id: i.slug,
        name: i.name,
        category: i.category ?? r.category,
        description: i.description,
        pricePerNight: i.price,
        currency: cat.tenant.currency,
        maxGuests: i.capacity ?? r.maxGuests,
        size: a.size ?? r.size,
        view: a.view ?? r.view,
        floor: a.floor ?? r.floor,
        bedType: a.bed ?? r.bedType,
        amenities: a.amenities ?? r.amenities ?? [],
        image: i.image ?? r.image,
        gallery: (i.images?.length ? i.images : [i.image ?? r.image]).filter(Boolean),
        featured: i.featured,
        available: i.available,
      };
    });
  const services = cat.items.filter(i => i.kind === 'service');
  if (services.length && out.spa) {
    out.spa.treatments = services.map(i => ({
      id: i.slug,
      category: i.attributes?.group || i.category,
      name: i.name,
      description: i.description,
      duration: i.duration_min,
      price: i.price,
      duo: Boolean(i.attributes?.duo),
    }));
  }
  out.live = true;
  return out;
}

let staticPromise;
const getStatic = () => (staticPromise ??= fetch('/data.json').then(r => r.json()));

function readCache() {
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_KEY()) || 'null');
    return c && Date.now() - c.at < CACHE_TTL ? c.cat : null;
  } catch {
    return null;
  }
}

let livePromise;
function fetchLive() {
  livePromise ??= (async () => {
    const [data, cat] = await Promise.all([getStatic(), api(`catalog?lang=${siteLang()}`, { timeout: 8000 })]);
    try { sessionStorage.setItem(CACHE_KEY(), JSON.stringify({ at: Date.now(), cat })); } catch { /* plein */ }
    return merge(data, cat);
  })();
  return livePromise;
}

// Données complètes (pour les formulaires) : cache de visite, sinon API, sinon local.
export async function getHotelData() {
  const data = await getStatic();
  const cached = readCache();
  if (cached) {
    fetchLive().catch(() => {});
    return merge(data, cached);
  }
  try {
    return await fetchLive();
  } catch {
    return { ...data, live: false };
  }
}

// Rendu progressif : cb(données) tout de suite, puis cb(données à jour) si l'API apporte du neuf.
export async function onHotelData(cb) {
  const data = await getStatic();
  const cached = readCache();
  const first = cached ? merge(data, cached) : data;
  cb(first, false);
  try {
    const fresh = await fetchLive();
    if (JSON.stringify(fresh.rooms) !== JSON.stringify(first.rooms) || JSON.stringify(fresh.spa) !== JSON.stringify(first.spa)) cb(fresh, true);
  } catch { /* on garde l'affichage local */ }
}
