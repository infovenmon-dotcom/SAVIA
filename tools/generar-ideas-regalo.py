#!/usr/bin/env python3
"""Genera docs/ideas-regalo/index.html: página indexable con los sets de regalo,
los kits con 3+1 y el acceso a «monta tu caja». Toma cabecera, pie y scripts de
tienda.html y precios/fotos de products.js. Ejecutar tras generar-fichas.js."""
import json, re, html, os
RAIZ = os.path.join(os.path.dirname(__file__), '..', 'docs')
SITIO = 'https://saviadealma.com'
src = open(os.path.join(RAIZ, 'tienda.html'), encoding='utf-8').read()
pj = open(os.path.join(RAIZ, 'assets/js/products.js'), encoding='utf-8').read()
D = json.loads(pj[pj.index('{'):pj.rindex('}') + 1])
P = {p['handle']: p for p in D['products']}
e = lambda s: html.escape(str(s), quote=True)
eur = lambda n: f"{n:.2f}".replace('.', ',') + ' €'
img = lambda p: '/' + p['images'][0].lstrip('/')

SETS = [
    ('set-ritual-calma', 'Ritual de Calma', 'La caja lista para un baño de desconexión.'),
    ('set-raices', 'Kit Raíces', 'Los tres jabones grandes de la Colección Raíces, con sales de Epsom.'),
    ('set-caprichos', 'Kit Caprichos', 'Los tres jabones grandes de la Colección Caprichos, con sales de Epsom.'),
]
KITS = [
    ('Kit de inicio', 'Champú, acondicionador y dos jabones: uno de calma y otro de energía, porque no todos los días necesitas lo mismo.',
     ['champu-cafeina-canela', 'acondicionador-coco', 'jabon-lavanda', 'jabon-naranja-canela']),
    ('Ducha sin plástico', 'Todo lo de la ducha en versión sólida: champú, jabón, desodorante y exfoliante.',
     ['champu-te-matcha', 'jabon-rosa-mosqueta', 'desodorante-algodon', 'exfoliante-cafe-coco']),
]

def tarjeta_set(h, nombre, txt):
    p = P[h]
    lis = ''.join(f'<li>{e(x)}</li>' for x in (p.get('features') or []))
    return f'''<article class="ir-card">
  <a href="/producto/{h}/" class="ir-img"><img src="{img(p)}" alt="{e(p['title'])}" loading="lazy" width="600" height="600"></a>
  <div class="ir-body">
    <h3><a href="/producto/{h}/">{e(nombre)}</a></h3>
    <p>{e(txt)}</p>
    <ul>{lis}</ul>
    <div class="ir-pp">{('<s>'+eur(p['precioAntes'])+'</s> ') if p.get('precioAntes') else ''}<b>{eur(p['price'])}</b><span>{('Ahorras '+eur(p['precioAntes']-p['price'])+' frente a comprarlo por separado') if p.get('precioAntes') else 'Envío incluido · caja de regalo'}</span></div>
    <div class="ir-btns"><button class="btn btn-primario" onclick="Carrito.añadir('{h}',1);abrirCarrito()">Añadir el set</button><a class="ir-link" href="/producto/{h}/">Ver el set →</a></div>
  </div>
</article>'''

def tarjeta_kit(nombre, txt, hs):
    L = [P[h] for h in hs]
    s = sum(p['price'] for p in L); m = min(p['price'] for p in L)
    fotos = ''.join(f'<a href="/producto/{p["handle"]}/"><img src="{img(p)}" alt="{e(p["title"])}" loading="lazy" width="200" height="200"></a>' for p in L)
    lis = ''.join(f'<li><a href="/producto/{p["handle"]}/">{e(p["title"].split(" · ")[0])}</a> · {eur(p["price"])}</li>' for p in L)
    js = ';'.join(f"Carrito.añadir('{h}',1)" for h in hs)
    return f'''<article class="ir-card">
  <div class="ir-fotos">{fotos}</div>
  <div class="ir-body">
    <h3>{e(nombre)}</h3>
    <p>{e(txt)}</p>
    <ul>{lis}</ul>
    <div class="ir-pp"><s>{eur(s)}</s> <b>{eur(s - m)}</b><span>3+1: ahorras {eur(m)}</span></div>
    <div class="ir-btns"><button class="btn btn-primario" onclick="{js};abrirCarrito()">Añadir el kit</button></div>
  </div>
</article>'''

FAQ = [
    ('¿Los pedidos llegan en caja de regalo?', 'Sí. Todos los pedidos van en caja de regalo y el paquete no lleva precios. Los sets llegan en su caja kraft.'),
    ('¿Puedo añadir un mensaje para la persona que lo recibe?', 'Sí. En el carrito, marca «¿Es para regalar?» y escribe tu mensaje: lo incluimos en una tarjeta dentro de la caja, incluida.'),
    ('¿Cómo funciona el 3+1?', 'De cada 4 productos que elijas, el de menor precio va de regalo. Se aplica solo en el carrito y vale con cualquier combinación de la tienda.'),
    ('¿Cuánto tarda en llegar?', 'Preparamos los pedidos en 1–2 días laborables y llegan en 24–48 h en Península. El envío va incluido a partir de 20 €.'),
    ('¿Son productos naturales?', 'Es cosmética sólida hecha a mano en España, sin plástico y cruelty free, con muchas opciones veganas.'),
]

titulo = 'Ideas para regalar · Sets y kits de cosmética natural · Savia de Alma'
desc = 'Ideas de regalo de cosmética sólida natural: sets con sales de Epsom y jabones artesanos, kits de champú y jabón con el 3+1 de regalo, o monta tu propia caja de regalo con tu mensaje.'
ld = [
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Ideas para regalar",
     "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITIO}/producto/{h}/", "name": P[h]['title']} for i, (h, _, _) in enumerate(SETS)]},
    {"@context": "https://schema.org", "@type": "FAQPage",
     "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
    {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO + "/"},
        {"@type": "ListItem", "position": 2, "name": "Ideas para regalar", "item": SITIO + "/ideas-regalo/"}]},
]

cuerpo = f'''
  <style>
    .ir-hero{{text-align:center;padding:34px 0 10px}}
    .ir-hero h1{{font-family:'Playfair Display',Georgia,serif;color:var(--verde-oscuro);font-size:clamp(1.9rem,5vw,2.6rem);margin:0 0 10px}}
    .ir-hero p{{max-width:720px;margin:0 auto 14px;line-height:1.6}}
    .ir-chips{{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 4px}}
    .ir-chips a{{border:1px solid #d9cfbf;border-radius:999px;padding:.45em 1em;text-decoration:none;color:var(--verde-oscuro);background:#fff;font-weight:600}}
    .ir-sec h2{{font-family:'Playfair Display',Georgia,serif;color:var(--verde-oscuro);font-size:1.7rem;margin:0 0 6px}}
    .ir-sec>.contenedor>p{{margin:0 0 18px;color:var(--texto-suave)}}
    .ir-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:18px}}
    .ir-card{{background:#fff;border:1px solid #e7e0d2;border-radius:18px;overflow:hidden;display:flex;flex-direction:column}}
    .ir-img img{{width:100%;height:auto;display:block;aspect-ratio:1;object-fit:cover;background:#f4f1ec}}
    .ir-fotos{{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:12px 12px 0}}
    .ir-fotos img{{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#f4f1ec;display:block}}
    .ir-body{{padding:16px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1}}
    .ir-body h3{{margin:0;font-family:'Playfair Display',Georgia,serif;font-size:1.35rem}}
    .ir-body h3 a{{color:var(--verde-oscuro);text-decoration:none}}
    .ir-body p{{margin:0;line-height:1.5}}
    .ir-body ul{{margin:0;padding-left:18px;font-size:.92rem;line-height:1.5;color:#555}}
    .ir-body ul a{{color:inherit}}
    .ir-pp{{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:auto}}
    .ir-pp b{{font-size:1.35rem;color:var(--verde-oscuro)}}.ir-pp s{{color:#999}}
    .ir-pp span{{font-size:.82rem;background:#eef4ef;color:var(--verde-oscuro);border-radius:999px;padding:.2em .7em}}
    .ir-btns{{display:flex;align-items:center;gap:14px;flex-wrap:wrap}}
    .ir-link{{color:var(--verde-oscuro);font-weight:600;text-decoration:none}}
    .ir-diy{{display:flex;flex-wrap:wrap;gap:22px;align-items:center;background:#c9a477 linear-gradient(135deg,#d4b289,#b98f5f);border-radius:20px;padding:26px;color:#2b1d0d}}
    .ir-diy h2{{color:#2b1d0d!important}}
    .ir-diy .slots{{display:grid;grid-template-columns:repeat(4,64px);gap:8px}}
    .ir-diy .slots span{{width:64px;height:64px;border:2px dashed rgba(60,35,10,.45);border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:700;background:rgba(255,255,255,.35)}}
    .ir-faq details{{background:#fff;border:1px solid #e7e0d2;border-radius:12px;padding:12px 16px;margin:0 0 10px}}
    .ir-faq summary{{font-weight:700;cursor:pointer;color:var(--verde-oscuro)}}
  </style>
  <section class="ir-hero"><div class="contenedor">
    <nav aria-label="Migas" style="font-size:.85rem;margin-bottom:8px"><a href="/">Inicio</a> › Ideas para regalar</nav>
    <h1>Ideas para regalar</h1>
    <p>Regalos de cosmética natural que se usan de verdad: <strong>sets listos para regalar</strong>, <strong>kits con el 3+1</strong> o una <strong>caja que montas tú</strong> con 4 productos a elegir. Todos llegan en caja de regalo y, si quieres, con una tarjeta con tu mensaje incluida.</p>
    <div class="ir-chips"><a href="#sets">🎁 Sets de regalo</a><a href="#kits">Kits con el 3+1</a><a href="#monta">Monta tu caja</a></div>
  </div></section>

  <section class="seccion ir-sec" id="sets"><div class="contenedor">
    <h2>Sets de regalo listos</h2>
    <p>Cerrados, en su caja kraft y con envío incluido. Solo tienes que elegir.</p>
    <div class="ir-grid">{''.join(tarjeta_set(*s) for s in SETS)}</div>
  </div></section>

  <section class="seccion ir-sec" id="kits"><div class="contenedor">
    <h2>Kits con el 3+1</h2>
    <p>Cuatro productos que combinan bien: el de menor precio va de regalo.</p>
    <div class="ir-grid">{''.join(tarjeta_kit(*k) for k in KITS)}</div>
  </div></section>

  <section class="seccion ir-sec" id="monta"><div class="contenedor">
    <div class="ir-diy">
      <div class="slots" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>
      <div style="flex:1 1 300px">
        <h2>¿Prefieres montar el tuyo?</h2>
        <p style="margin:6px 0 14px;line-height:1.6">Elige 4 productos de toda la tienda (champús, jabones, desodorantes, faciales…) y te los mandamos juntos en una caja de regalo. Con el 3+1, el de menor precio va de regalo.</p>
        <a class="btn btn-primario" href="/#crea-tu-caja">🎁 Montar mi caja</a> <a class="ir-link" href="/regalo-4x3/" style="margin-left:10px;color:#2b1d0d">Ver toda la tienda con el 3+1 →</a>
      </div>
    </div>
  </div></section>

  <section class="seccion ir-sec ir-faq"><div class="contenedor" style="max-width:820px">
    <h2>Preguntas sobre los regalos</h2>
    {''.join(f'<details><summary>{e(q)}</summary><p style="margin:8px 0 0;line-height:1.6">{e(a)}</p></details>' for q, a in FAQ)}
  </div></section>
'''

# cabecera y pie de tienda.html, con rutas absolutas
s = re.sub(r'(href|src)="(?!https?:|/|#|mailto:|tel:)([^"]+)"', lambda m: f'{m.group(1)}="/{m.group(2)}"', src)
a = s.index('  <!-- Intro -->'); b = s.index('  <!-- Footer -->')
s = s[:a] + cuerpo + '\n' + s[b:]
s = re.sub(r'<title>.*?</title>', f'<title>{e(titulo)}</title>', s, 1)
s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">', s, 1)
s = s.replace('<link rel="canonical" href="https://saviadealma.com/tienda.html">', f'<link rel="canonical" href="{SITIO}/ideas-regalo/">')
s = s.replace('<meta property="og:url" content="https://saviadealma.com/tienda.html">', f'<meta property="og:url" content="{SITIO}/ideas-regalo/">')
s = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{e(titulo)}">', s, 1)
s = re.sub(r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{e(titulo)}">', s, 1)
s = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{e(desc)}">', s, 1)
s = re.sub(r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{e(desc)}">', s, 1)
og = SITIO + img(P['set-ritual-calma'])
s = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{og}">', s, 1)
s = re.sub(r'<meta name="twitter:image" content="[^"]*">', f'<meta name="twitter:image" content="{og}">', s, 1)
s = s.replace('</head>', ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in ld) + '</head>', 1)
os.makedirs(os.path.join(RAIZ, 'ideas-regalo'), exist_ok=True)
open(os.path.join(RAIZ, 'ideas-regalo', 'index.html'), 'w', encoding='utf-8').write(s)
print('ideas-regalo/index.html generado')
