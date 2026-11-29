"""Génère le mode d'emploi de l'espace d'administration (es, fr, en, vi).

    python3 admin/manual-src/build_manual.py

Écrit admin/public/manual/<langue>.html ; les captures sont dans
admin/public/manual/img/<langue>/ (produites par le script de capture).
Le mode d'emploi est servi par le Worker sous /admin/manual/ : réservé aux
sessions connectées, comme le reste de l'espace d'administration.
"""
from pathlib import Path
from html import escape
from content import TEXT  # textes par langue

OUT = Path(__file__).resolve().parent.parent / 'public' / 'manual'
LANGS = ['es', 'fr', 'en', 'vi']
NAMES = {'es': 'Español', 'fr': 'Français', 'en': 'English', 'vi': 'Tiếng Việt'}


def ui(s):
    """[[Texte]] -> libellé d'interface mis en valeur ; le reste est échappé."""
    out, rest = '', s
    while '[[' in rest:
        a, _, b = rest.partition('[[')
        label, _, rest = b.partition(']]')
        out += escape(a) + f'<span class="ui">{escape(label)}</span>'
    out += escape(rest)
    return out.replace('**', '')


def phone(lang, name, caption):
    return (f'<figure class="phone"><img src="img/{lang}/{name}.webp" alt="{escape(caption)}" loading="lazy" '
            f'width="540" height="1170"><figcaption>{escape(caption)}</figcaption></figure>')


def step(lang, st):
    shots = ''.join(phone(lang, n, c) for n, c in st['shots'])
    items = ''.join(f'<li>{ui(i)}</li>' for i in st['items'])
    notes = ''
    for kind in ('tip', 'warn'):
        if st.get(kind):
            title, body = st[kind]
            notes += f'<div class="{kind}"><strong>{escape(title)}</strong>{ui(body)}</div>'
    cls = 'step two' if len(st['shots']) == 2 else 'step'
    return (f'<div class="{cls}">{shots}<div class="text"><h3>{escape(st["h3"])}</h3>'
            f'<ol class="how">{items}</ol>{notes}</div></div>')


CSS = Path(__file__).with_name('manual.css').read_text()


def page(lang):
    T = TEXT[lang]
    langs = ''.join(f'<a href="{l}" {"aria-current=page" if l == lang else ""}>{NAMES[l]}</a>' for l in LANGS)
    toc = ''.join(f'<a href="#{sid}">{escape(label)}</a>' for sid, label in T['toc'])
    body = ''
    for sec in T['sections']:
        inner = ''.join(step(lang, st) for st in sec.get('steps', []))
        if sec.get('platforms'):
            inner += '<div class="platforms">' + ''.join(
                f'<div class="platform"><h3>{escape(p["h3"])}</h3><ol class="how">{"".join(f"<li>{ui(i)}</li>" for i in p["items"])}</ol>'
                + (f'<div class="warn"><strong>{escape(p["warn"][0])}</strong>{ui(p["warn"][1])}</div>' if p.get('warn') else '')
                + '</div>' for p in sec['platforms']) + '</div>'
        if sec.get('gallery'):
            inner += '<div class="gallery">' + ''.join(phone(lang, n, c) for n, c in sec['gallery']) + '</div>'
        if sec.get('faq'):
            inner += '<dl class="faq">' + ''.join(f'<div><dt>{escape(q)}</dt><dd>{ui(a)}</dd></div>' for q, a in sec['faq']) + '</dl>'
        intro = f'<p class="muted">{ui(sec["intro"])}</p>' if sec.get('intro') else ''
        body += (f'<section class="chapter" id="{sec["id"]}"><header><p class="eyebrow">{escape(sec["eyebrow"])}</p>'
                 f'<h2>{escape(sec["h2"])}</h2>{intro}</header>{inner}</section>')
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1A1A18">
<title>{escape(T["title"])}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500;600&display=swap">
<style>{CSS}</style>
</head>
<body>
<div class="topbar"><a class="back" href="/admin/#/ajustes">‹ {escape(T["back"])}</a><nav class="langs" aria-label="{escape(T["language"])}">{langs}</nav></div>
<div class="wrap">
  <header class="intro">
    <p class="eyebrow">{escape(T["eyebrow"])}</p>
    <h1>{escape(T["h1"])}</h1>
    <p class="lead">{ui(T["lead"])}</p>
  </header>
  <nav class="toc" aria-label="{escape(T["toc_label"])}">{toc}</nav>
  {body}
  <footer>{escape(T["footer"])}</footer>
</div>
</body>
</html>
'''


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        (OUT / f'{lang}.html').write_text(page(lang), encoding='utf-8')
        print('écrit', lang)
    links = ''.join(f'<li><a href="{l}">{NAMES[l]}</a></li>' for l in LANGS)
    (OUT / 'index.html').write_text(
        f'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<meta name="robots" content="noindex"><title>Manual</title><style>{CSS}</style></head>'
        f'<body><div class="wrap"><h1>Manual</h1><ul class="pick">{links}</ul></div></body></html>', encoding='utf-8')
