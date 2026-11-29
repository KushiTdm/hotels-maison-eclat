"""Captures du mode d'emploi, par langue, sur la copie locale du site.

1. npm run build && npx wrangler dev --port 8787 --ip localhost   (secrets dans .dev.vars)
2. python3 admin/manual-src/capture.py es fr en vi
3. python3 admin/manual-src/build_manual.py

Chaque langue remet la démo à zéro (seeds du dossier portfolio-backend).
Le jeton du séjour de démo est tiré au hasard à chaque exécution.
"""
import json, secrets, subprocess, sys, time, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

BACK = Path('/Users/bichou/Documents/Dev/Projets Dev/portfolio-backend')
OUT = Path('/Users/bichou/Documents/Dev/Projets Dev/hotels/project-maison_eclat/admin/public/manual/img')
BASE = 'http://localhost:8787'
GUEST_TOKEN = secrets.token_urlsafe(24)

def sql(arg):
    r = subprocess.run([str(BACK / 'scripts/sql.sh'), *arg], capture_output=True, text=True, cwd=BACK)
    return r.stdout

def reset(lang):
    for f in ['maison-eclat.sql', 'maison-eclat-guest.sql', 'maison-eclat-photos.sql']:
        sql([f'supabase/seeds/{f}'])
    sql(['-c', f"update portfolio.guest_passes set token_hash = portfolio.sha256('{GUEST_TOKEN}'), locale = '{lang}' where is_seed"])
    out = sql(['-c', "select portfolio.create_admin_code('maison-eclat', interval '1 hour', 'manual-capture', 5) as r"])
    time.sleep(65)  # cache des hôtels de la fonction serveur (60 s)
    return json.loads(out)[0]['r']['code']

W = "const w=async s=>{for(let i=0;i<50&&!document.querySelector(s);i++)await new Promise(r=>setTimeout(r,150));return document.querySelector(s)};const closeAll=()=>{document.querySelectorAll('.sheet-wrap').forEach(x=>x.remove());document.body.classList.remove('no-scroll','lock');};"

def shot(page, lang, name, js=None, wait=1.0):
    if js:
        page.evaluate(f"(async()=>{{{W} {js} }})()")
    time.sleep(wait)
    png = page.screenshot()
    im = Image.open(io.BytesIO(png)).convert('RGB')
    im = im.resize((540, round(im.height * 540 / im.width)), Image.LANCZOS)
    d = OUT / lang
    d.mkdir(parents=True, exist_ok=True)
    im.save(d / f'{name}.webp', 'WEBP', quality=80, method=6)
    print(lang, name, flush=True)

def run(lang, p):
    code = reset(lang)
    dev = p.devices['Pixel 7']
    b = p.chromium.launch(executable_path=str(next(Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell'))))
    # ---- page de connexion (sans session)
    ctx = b.new_context(**dev, locale=lang)
    ctx.add_init_script("try{Object.defineProperty(Notification,'permission',{get:()=>'default'})}catch(e){}")
    pg = ctx.new_page()
    pg.goto(f'{BASE}/admin/')
    pg.evaluate(f"localStorage.setItem('me-admin-lang','{lang}')")
    pg.reload(); pg.wait_for_selector('#c')
    shot(pg, lang, 'a01-acceso', wait=0.4)
    pg.fill('#c', code); pg.click('#b')
    pg.wait_for_selector('.tabs', timeout=20000)
    pg.evaluate(f"localStorage.setItem('me-admin-lang','{lang}')")
    pg.goto(f'{BASE}/admin/#/solicitudes'); pg.wait_for_selector('[data-id]', timeout=20000)
    shot(pg, lang, 'a02-reservas', "window.scrollTo(0,0);")
    shot(pg, lang, 'a03-detalle', "document.querySelector('[data-id]').click(); await w('.sheet .facts');")
    shot(pg, lang, 'a03b-detalle-correo', "const d=document.querySelector('.sheet details.mail'); if(d) d.open=true; document.querySelector('.sheet .actions').scrollIntoView({block:'end'});")
    shot(pg, lang, 'a04-confirmada', "document.querySelector('.sheet [data-act=confirm]').click(); await w('.sheet .done');", 1.5)
    shot(pg, lang, 'a05-web', "closeAll(); document.querySelector('[data-scope=web]').click(); await w('.card.lead');", 1.2)
    shot(pg, lang, 'a06-calendario', "location.hash='#/calendario'; await w('[data-cal=rooms]'); document.querySelector('[data-cal=rooms]').click(); await w('.cal-free');", 1.2)
    shot(pg, lang, 'a07-bloquear', "document.querySelectorAll('.cal-free')[45].click(); await w('.sheet form');")
    shot(pg, lang, 'a08-spa', "closeAll(); document.querySelector('[data-cal=spa]').click(); await w('[data-move=\"1\"]'); await new Promise(r=>setTimeout(r,500)); document.querySelector('[data-move=\"1\"]').click(); await w('.cal-bk');", 1.2)
    shot(pg, lang, 'a09-pedidos', "closeAll(); location.hash='#/huespedes'; await w('[data-o]');", 1.2)
    shot(pg, lang, 'a10-pedido', "document.querySelector('[data-o]').click(); await w('.sheet .facts');")
    shot(pg, lang, 'a11-chat', "closeAll(); document.querySelector('[data-g=chat]').click(); await w('[data-p]'); document.querySelector('[data-p]').click(); await w('.sheet .msg');", 1.2)
    shot(pg, lang, 'a12-estancias', "closeAll(); document.querySelector('[data-g=stays]').click(); await w('[data-new-stay]'); await w('[data-p]');", 1.0)
    shot(pg, lang, 'a13-nueva', "document.querySelector('[data-new-stay]').click(); await w('.sheet [data-form=b]');", 1.0)
    shot(pg, lang, 'a14-qr', "document.querySelector('.sheet [data-form=b]').requestSubmit(); await w('.sheet img.qr');", 1.2)
    shot(pg, lang, 'a15-catalogo', "closeAll(); location.hash='#/habitaciones'; await w('[data-cat=room]'); document.querySelector('[data-cat=room]').click(); await w('.card.room');", 1.2)
    shot(pg, lang, 'a16-habitacion', "document.querySelector('.card.room').click(); await w('#room-form');", 1.2)
    shot(pg, lang, 'a17-fotos', "document.querySelector('.photos-box').scrollIntoView({block:'start'});", 1.2)
    shot(pg, lang, 'a18-temporadas', "document.querySelector('#rate-form').scrollIntoView({block:'end'});")
    shot(pg, lang, 'a19-spa', "closeAll(); document.querySelector('[data-cat=service]').click(); await w('[data-id]');", 1.0)
    shot(pg, lang, 'a20-servicios', "document.querySelector('[data-cat=extra]').click(); await new Promise(r=>setTimeout(r,1200));")
    shot(pg, lang, 'a21-guia', "document.querySelector('[data-cat=guide]').click(); await w('#guide [data-id]');")
    shot(pg, lang, 'a22-guia-edit', "document.querySelector('#guide [data-id]').click(); await w('.sheet form');")
    shot(pg, lang, 'a23-ajustes', "closeAll(); location.hash='#/ajustes'; window.scrollTo(0,0);", 1.2)
    shot(pg, lang, 'a24-ajustes-2', "window.scrollTo(0, document.body.scrollHeight);")
    ctx.close()
    # ---- application client
    ctx = b.new_context(**dev, locale=lang)
    pg = ctx.new_page()
    pg.goto(f'{BASE}/sejour/?k={GUEST_TOKEN}')
    pg.evaluate(f"localStorage.setItem('me-stay-lang','{lang}')")
    pg.goto(f'{BASE}/sejour/#/inicio'); pg.wait_for_selector('.hero', timeout=20000)
    shot(pg, lang, 'g01-inicio', "window.scrollTo(0,0);", 1.5)
    shot(pg, lang, 'g02-accesos', "document.querySelector('.quick').scrollIntoView({block:'start'}); window.scrollBy(0,-90);")
    shot(pg, lang, 'g03-servicios', "location.hash='#/servicios'; await w('[data-ex]');", 1.2)
    shot(pg, lang, 'g04-pedido', "document.querySelector('[data-ex=\"breakfast-room\"]').click(); await w('.sheet form');")
    shot(pg, lang, 'g05-spa', "closeAll(); location.hash='#/servicios'; await new Promise(r=>setTimeout(r,400)); (await w('[data-spa]')).click(); await w('.slot');", 1.5)
    shot(pg, lang, 'g06-guia', "closeAll(); location.hash='#/guia'; await w('.place');", 1.0)
    shot(pg, lang, 'g07-recepcion', "location.hash='#/chat'; await w('.msg');", 1.5)
    shot(pg, lang, 'g08-estancia', "location.hash='#/estancia'; await w('.req');", 1.2)
    shot(pg, lang, 'g09-prolongar', "document.querySelector('[data-extend]').click(); await w('.quote .sum, .quote .alert');", 1.5)
    ctx.close()
    b.close()

if __name__ == '__main__':
    with sync_playwright() as p:
        for lang in sys.argv[1:]:
            run(lang, p)
    print('terminé')
