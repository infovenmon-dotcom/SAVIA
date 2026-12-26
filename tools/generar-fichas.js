#!/usr/bin/env node
/* OJO (26/12/2026): este generador esta desfasado respecto a docs/. Si se ejecuta,
   devuelve textos antiguos ("2 gratis"), quita la tarjeta regalo del menu y borra la
   guia de limpiador-facial-solido y los bloques "Combinalo con". No ejecutar sin ponerlo al dia. */
/* Genera una pagina estatica por producto a partir de products.js.
   El precio y los datos viven SOLO en products.js: estas paginas se
   regeneran, no se editan a mano.
       node tools/generar-fichas.js                                     */
const fs = require('fs');
const path = require('path');
const { seoDe } = require('./seo-fichas');
const { menuHTML } = require('./menu');

const RAIZ = path.join(__dirname, '..', 'docs');
const SITIO = 'https://saviadealma.com';

/* Sello de version de los assets: al cambiar un .js o .css hay que
   subirlo, o los navegadores siguen sirviendo la copia en cache. */
const V = '20261222-1';

/* --- cargar el catalogo sin navegador --- */
const src = fs.readFileSync(path.join(RAIZ, 'assets/js/products.js'), 'utf8');
const window = {};
new Function('window', src)(window);
const DATA = window.SAVIA_DATA;
const PRODUCTOS = DATA.products;

/* Resenas reales de compradores de Amazon.es. Se muestran citando la
   fuente; NO se marcan con schema Review: el marcado de resenas propias
   en Product esta restringido por Google y aqui no aportaria nada. */
const win2 = {};
new Function('window', fs.readFileSync(path.join(RAIZ, 'assets/js/reviews.js'), 'utf8'))(win2);
const RESENAS = win2.SAVIA_RESENAS || {};

/* Paginas por familia (textos en tools/familias.js). */
const FAMILIAS = require('./familias.js')
  .filter(f => PRODUCTOS.some(p => p.collection === f.coleccion));
const FAMILIA_DE = Object.fromEntries(FAMILIAS.map(f => [f.coleccion, f]));

/* Un cosmetico no puede atribuirse el tratamiento o la curacion de una
   enfermedad (Reg. 1223/2009 y Reg. 655/2013). Una resena es del cliente,
   pero al destacarla en la ficha el claim pasa a ser de la marca. Por eso
   las que nombran patologias o curacion no se publican aqui. */
const CLAIM_MEDICO = /psoriasis|dermatitis|ecce?ma|eczema|alopecia|fungic|infecci|cur(a|o|ado)\b|milagro|brote|medicament/i;
function resenasPublicables(handle) {
  return (RESENAS[handle] || []).filter(rv => !CLAIM_MEDICO.test(rv.t));
}

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const rel = u => /^https?:/.test(String(u || '')) ? u : '/' + String(u || '').replace(/^\//, '');
const abs = u => u && u.startsWith('http') ? u : SITIO + '/' + String(u || '').replace(/^\//, '');

const CABECERA = `  <div class="barra-fija">
    <header class="cabecera">
      <div class="cabecera-inner">
        <a class="logo" href="/index.html"><img class="logo-img" src="/assets/img/logo-negro.png" alt="Savia de Alma"></a>
        ${menuHTML()}
        <button class="boton-carrito" onclick="abrirCarrito()">
          🛒 <span class="carrito-contador oculto" data-carrito-contador>0</span>
        </button>
      </div>
    </header>
  </div>`;

const PIE = `  <footer class="pie">
    <div class="contenedor pie-inner">
      <div class="pie-marca">
        <img class="pie-logo" src="/assets/img/logo-blanco.png" alt="Savia de Alma">
        <p>Cosmética sólida natural · Hecha a mano en España</p>
      </div>
      <nav class="pie-col">
        <h4>Mapa del sitio</h4>
        <a href="/index.html">Inicio</a>
        <a href="/tienda.html">Tienda</a>
        <a href="/index.html#contacto">Contacto</a>
        <a href="/rituales/">Rituales de 4 productos</a>
        <a href="/encuentra-tu-ritual/">Encuentra tu ritual</a>
        <a href="/ritual-de-calma">Guía Ritual de Calma</a>
      </nav>
      <nav class="pie-col">
        <h4>Productos</h4>
        ${FAMILIAS.map(f => `<a href="/${f.ruta}/">${esc(f.h1)}</a>`).join('\n        ')}
      </nav>
      <nav class="pie-col">
        <h4>Legales</h4>
        <a href="/aviso-legal.html">Aviso legal</a>
        <a href="/condiciones-venta.html">Condiciones de venta</a>
        <a href="/privacidad.html">Privacidad y cookies</a>
        <a href="/envios.html">Envíos</a>
        <a href="/devoluciones.html">Devoluciones y desistimiento</a>
        <a href="/accesibilidad.html">Accesibilidad</a>
      </nav>
    </div>
    <small>© Savia de Alma</small>
  </footer>
  <div class="kit-digital">
    <img src="/assets/img/kit-digital.png" alt="Programa Kit Digital, financiado por los fondos Next Generation EU - Plan de Recuperación, Transformación y Resiliencia, Gobierno de España, red.es">
  </div>
  <div class="overlay" id="overlay" onclick="cerrarCarrito()"></div>
  <aside class="panel-carrito" id="panel-carrito" aria-label="Carrito">
    <div class="panel-cab">
      <h3>Tu carrito</h3>
      <button class="cerrar" onclick="cerrarCarrito()" aria-label="Cerrar">×</button>
    </div>
    <div class="panel-items" id="carrito-items"></div>
    <div class="panel-resumen" id="carrito-resumen"></div>
  </aside>
  <script src="/assets/js/products.js?v=20261218-2"></script>
  <script>
    /* products.js guarda las imagenes con ruta relativa ("assets/img/..").
       Desde /producto/<handle>/ eso apunta dentro de esta carpeta y el
       carrito pintaria miniaturas rotas. Se pasan a ruta absoluta antes
       de que cart.js lea el catalogo. */
    (function () {
      var d = window.SAVIA_DATA;
      if (!d || !d.products) return;
      var abs = function (u) {
        return (u && u[0] !== '/' && !/^https?:/.test(u)) ? '/' + u : u;
      };
      d.products.forEach(function (p) {
        p.image = abs(p.image);
        if (Array.isArray(p.images)) p.images = p.images.map(abs);
      });
    })();
  </script>
  <script src="/assets/js/config.js"></script>
  <script src="/assets/js/precios.js?v=${V}"></script>
  <script src="/assets/js/cart.js?v=${V}"></script>
  <script src="/assets/js/checkout.js?v=${V}"></script>
  <script>
    /* La ficha no carga app.js (espera la rejilla de la tienda), asi que
       anade al carrito con la API de Carrito directamente. */
    function anadirDesdeFicha(handle) {
      if (!window.Carrito) { location.href = '/tienda.html?producto=' + handle; return; }
      Carrito.fijar(handle, (Carrito.items[handle] || 0) + 1);
      if (typeof abrirCarrito === 'function') abrirCarrito();
    }
  </script>
  <script src="/assets/js/ficha.js?v=${V}"></script>
  <script src="/assets/js/avisame.js?v=20261205-1"></script>
  <script src="/assets/js/menu.js?v=${V}"></script>
  <script src="/assets/js/accesibilidad.js"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "55b5e0bbafb34a94bc832c5a8500b78d"}'></script>
  <script src="/assets/js/pixeles.js?v=20261218-1" defer></script>`;

/* Envio y devoluciones para Google (Fichas de comerciantes). Reflejan
   envios.html, devoluciones.html y las tarifas del Worker (stripe/worker.js:
   ENVIO_GRATIS_DESDE / ENVIO_PENINSULA / ENVIO_BALEARES). Si cambian alli,
   cambiarlas aqui tambien. La tarifa es la de comprar solo ese producto. */
const ENVIO = { gratisDesde: 20, peninsula: 3.95, baleares: 6 };
function envioSchema(precio) {
  const tarifa = (coste) => ({ '@type': 'MonetaryAmount', value: (precio >= ENVIO.gratisDesde ? 0 : coste).toFixed(2), currency: 'EUR' });
  const plazo = (min, max) => ({
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: min, maxValue: max, unitCode: 'DAY' },
  });
  return [
    { '@type': 'OfferShippingDetails', shippingRate: tarifa(ENVIO.peninsula),
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ES' }, deliveryTime: plazo(1, 2) },
    { '@type': 'OfferShippingDetails', shippingRate: tarifa(ENVIO.baleares),
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ES', addressRegion: 'IB' }, deliveryTime: plazo(2, 3) },
  ];
}
const DEVOLUCION_SCHEMA = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'ES',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnMethod: 'https://schema.org/ReturnByMail',
  // Los gastos de la devolución los paga el cliente (devoluciones.html §3): sin importe fijo.
  returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  merchantReturnLink: SITIO + '/devoluciones.html',
};

function ficha(p) {
  const url = `${SITIO}/producto/${p.handle}/`;
  const sp = p.specs || {};
  const imgs = (p.images && p.images.length ? p.images : [p.image]).filter(Boolean);
  const desc = (p.descripcion || p.short || '').trim();
  const seo = seoDe(p);
  const metaDesc = seo ? seo.desc : (p.short || desc).slice(0, 155);
  const tituloSeo = seo ? seo.titulo : p.title;

  // Los "Proximamente" se anuncian sin precio: una Offer sin price es un dato
  // invalido para Google, asi que en esos casos no se emite oferta ninguna.
  const conPrecio = typeof p.price === 'number' && isFinite(p.price) && p.price > 0;

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    image: imgs.map(abs),
    brand: { '@type': 'Brand', name: 'Savia de Alma' },
  };
  if (conPrecio) {
    jsonld.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'EUR',
      price: Number(p.price).toFixed(2),
      availability: p.proximamente
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'Savia de Alma' },
      shippingDetails: envioSchema(Number(p.price)),
      hasMerchantReturnPolicy: DEVOLUCION_SCHEMA,
    };
  }
  if (desc) jsonld.description = desc;
  if (p.sku) jsonld.sku = p.sku;
  if (p.collectionName || p.type) jsonld.category = p.collectionName || p.type;
  if (sp.peso) jsonld.weight = { '@type': 'QuantitativeValue', name: sp.peso };

  const migas = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITIO + '/' },
      { '@type': 'ListItem', position: 2, name: 'Tienda', item: SITIO + '/tienda.html' },
      ...(FAMILIA_DE[p.collection]
        ? [{ '@type': 'ListItem', position: 3, name: FAMILIA_DE[p.collection].h1, item: `${SITIO}/${FAMILIA_DE[p.collection].ruta}/` },
           { '@type': 'ListItem', position: 4, name: p.title, item: url }]
        : [{ '@type': 'ListItem', position: 3, name: p.title, item: url }]),
    ],
  };

  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('\n          ');
  const fila = (k, v) => v ? `<div class="ficha-dato"><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(tituloSeo)} | Savia de Alma</title>
  <meta name="description" content="${esc(metaDesc)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${esc(tituloSeo)} | Savia de Alma">
  <meta property="og:description" content="${esc(metaDesc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(abs(imgs[0]))}">
  <link rel="stylesheet" href="/assets/css/styles.css?v=${V}">
  <link rel="stylesheet" href="/assets/css/ficha.css?v=${V}">
  <link rel="icon" href="/assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
  <script type="application/ld+json">${JSON.stringify(migas)}</script>
</head>
<body>
${CABECERA}

  <main class="contenedor ficha">
    <nav class="ficha-migas" aria-label="Migas de pan">
      <a href="/index.html">Inicio</a> › <a href="/tienda.html">Tienda</a> ›${FAMILIA_DE[p.collection] ? ` <a href="/${FAMILIA_DE[p.collection].ruta}/">${esc(FAMILIA_DE[p.collection].h1)}</a> ›` : ''} <span>${esc(p.title)}</span>
    </nav>

    <div class="ficha-grid">
      <div class="ficha-galeria">
        <img class="ficha-img-grande" src="${esc(rel(imgs[0]))}" alt="${esc(p.title)}" width="800" height="800">
        ${imgs.slice(1).map(i => `<img class="ficha-img-mini" src="${esc(rel(i))}" alt="${esc(p.title)}" loading="lazy" width="200" height="200">`).join('\n        ')}
      </div>

      <div class="ficha-info">
        <p class="ficha-coleccion">${esc(p.collectionName || p.type || '')}</p>${p.gama ? `\n        <p class="ficha-gama ficha-gama-${slugGama(p.gama)}"><span>Colección</span> ${esc(p.gama.replace(/^Colección\s+/i, ''))}</p>` : ''}
        <h1>${esc(p.title)}</h1>
        ${(() => { const rs = resenasPublicables(p.handle); if (!rs.length) return ''; const m = rs.reduce((a, r) => a + (r.r || 5), 0) / rs.length; return `<a class="ficha-estrellas" href="#opiniones"><span aria-hidden="true">${'★'.repeat(Math.round(m))}${'☆'.repeat(5 - Math.round(m))}</span> ${m.toFixed(1).replace('.', ',')} · ${rs.length} ${rs.length === 1 ? 'opinión' : 'opiniones'} de Amazon</a>`; })()}
        ${p.lema ? `<p class="ficha-lema">${esc(p.lema)}</p>` : ''}
        ${p.destacado ? `<p class="ficha-destacado">${esc(p.destacado)}</p>` : ''}
        ${p.guia ? `<p class="ficha-guia"><a href="${esc(p.guia.url)}">${esc(p.guia.texto)}</a></p>` : ''}
        ${conPrecio
          ? `<p class="ficha-precio" id="ficha-precio" data-handle="${p.handle}">${Number(p.price).toFixed(2).replace('.', ',')} €</p>${p.lanzamiento ? '\n        <p class="sello-lanzamiento">✦ Precio especial de lanzamiento</p>' : ''}`
          : `<p class="ficha-precio ficha-sin-precio" id="ficha-precio" data-handle="${p.handle}">Precio por confirmar</p>`}
        <p class="ficha-corta">${esc(p.short || '')}</p>
        ${(p.colores && p.colores.length > 1) ? `<div class="ficha-colores">
          <span class="fc-eti">Color</span>
          <div class="fc-opciones">
            ${p.colores.map(c => {
              const otro = PRODUCTOS.find(x => x.handle === c.handle);
              const img = otro ? rel(otro.image) : '';
              return c.handle === p.handle
                ? `<span class="fc-op fc-activa" aria-current="true">
                     <img src="${esc(img)}" alt="${esc(c.nombre)}" width="56" height="56">
                     <small>${esc(c.nombre)}</small></span>`
                : `<a class="fc-op" href="/producto/${esc(c.handle)}/">
                     <img src="${esc(img)}" alt="${esc(c.nombre)}" width="56" height="56" loading="lazy">
                     <small>${esc(c.nombre)}</small></a>`;
            }).join('\n            ')}
          </div>
        </div>` : ''}
        ${p.proximamente
          ? `<button class="btn btn-secundario btn-bloque" disabled>Próximamente</button>
        <div id="avisar" data-avisame="${p.handle}"></div>`
          : `<button class="btn btn-primario btn-bloque" id="ficha-comprar" onclick="anadirDesdeFicha('${p.handle}')">Añadir al carrito</button>
        <p class="ficha-confianza"><span>📦 Envío incluido desde 20 €</span><span>🎁 Caja de regalo</span><span>🔒 Pago seguro</span></p>
        <a class="btn btn-secundario btn-bloque" href="/tienda.html?producto=${encodeURIComponent(p.handle)}">Ver en la tienda</a>
        <p class="ficha-nota">🎁 Llega en caja de regalo y, si quieres, con una tarjeta con tu mensaje (incluida, al pagar).<br>🚚 Preparamos en 1–2 días laborables · entrega 24–48 h en Península.</p>`}
        ${p.exclusiveWeb ? '<p class="ficha-nota">🌿 Exclusivo de la web</p>' : ''}
        ${(p.features && p.features.length) ? `<ul class="ficha-features">
          ${li(p.features)}
        </ul>` : ''}
      </div>
    </div>

    ${desc ? `<section class="ficha-bloque"><h2>Descripción</h2><p>${esc(desc)}</p></section>` : ''}

    ${p.mensajeRegalo ? `<section class="ficha-bloque ficha-mensaje">
      <h2>💌 Incluye tu mensaje</h2>
      <p>${esc(p.mensajeRegalo)}</p>
    </section>` : ''}

    ${p.galeriaBloque ? `<section class="ficha-bloque ficha-galeria-bloque">
      <h2>${esc(p.galeriaBloque)}</h2>
      <div class="fgb-rejilla">
        ${imgs.slice(1).map(i => `<img src="${esc(rel(i))}" alt="${esc(p.title)}" loading="lazy" width="600" height="600">`).join('\n        ')}
      </div>
    </section>` : ''}

    ${(p.bullets && p.bullets.length) ? `<section class="ficha-bloque">
      <h2>Por qué te va a gustar</h2>
      <ul>
          ${li(p.bullets)}
      </ul>
    </section>` : ''}

    ${(p.indicado || sp.indicado) ? `<section class="ficha-bloque"><h2>Indicado para</h2><p>${esc(p.indicado || sp.indicado)}</p></section>` : ''}
    ${(p.modoUso || sp.modoUso) ? `<section class="ficha-bloque"><h2>Modo de uso</h2><p>${esc(p.modoUso || sp.modoUso)}</p></section>` : ''}
    ${p.montaTuyo ? `<section class="ficha-bloque ficha-monta">
      <h2>${esc(p.montaTuyo.titulo)}</h2>
      <p>${esc(p.montaTuyo.texto)}</p>
      <div class="fm-prods">
        ${(p.montaTuyo.productos || []).map(h => PRODUCTOS.find(x => x.handle === h)).filter(Boolean).map(o => `<a href="/producto/${esc(o.handle)}/"><img src="${esc(rel(o.image))}" alt="${esc(o.title)}" loading="lazy" width="160" height="160"><small>${esc(o.title.split(' · ')[0].replace(/^Jabón Artesanal (de )?|^Champú Sólido |^Desodorante Sólido /, ''))}</small></a>`).join('\n        ')}
      </div>
      <a class="btn btn-primario" href="${esc(p.montaTuyo.url)}">${esc(p.montaTuyo.boton)}</a>
    </section>` : ''}
    ${p.precauciones ? `<section class="ficha-bloque ficha-precauciones"><h2>Precauciones</h2><p>${esc(p.precauciones)}</p></section>` : ''}

    <section class="ficha-bloque">
      <h2>Ficha técnica</h2>
      <dl class="ficha-datos">
        ${fila('Referencia', p.sku)}
        ${fila('Peso', sp.peso)}
        ${fila('Elaboración', sp.fabricacion)}
        ${fila('Registro CPNP', sp.cpnp)}
      </dl>
      ${sp.inci ? `<p class="ficha-inci"><strong>Ingredients:</strong> ${esc(sp.inci)}</p>` : ''}
    </section>

    ${resenasPublicables(p.handle).length ? `<section class="ficha-bloque ficha-resenas" id="opiniones">
      <h2>⭐ Opiniones de clientes</h2>
      ${resenasPublicables(p.handle).map(rv => `<div class="fr-item">
        <div class="resena-estrellas">${'★'.repeat(rv.r || 5)}${'☆'.repeat(5 - (rv.r || 5))}</div>
        <p>“${esc(rv.t)}”</p>
        <cite>— ${esc(rv.n)}</cite>
      </div>`).join('\n      ')}
    </section>` : ''}

    <section class="ficha-bloque ficha-resenas" id="opiniones-web" data-handle="${p.handle}" hidden></section>

    ${(!p.proximamente && conPrecio) ? `<div class="ficha-barra" id="ficha-barra" aria-hidden="true">
      <div class="fb-txt"><strong>${esc(p.title.split(' · ')[0])}</strong><span class="fb-precio" id="fb-precio">${Number(p.price).toFixed(2).replace('.', ',')} €</span></div>
      <button class="btn btn-primario" type="button" tabindex="-1" onclick="anadirDesdeFicha('${p.handle}')">Añadir al carrito</button>
    </div>` : ''}

    <p class="ficha-volver"><a href="/tienda.html">← Ver todos los productos</a></p>
  </main>

${PIE}
</body>
</html>
`;
}

/* --- paginas por familia --- */
const slugGama = g => g.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^coleccion\s+/, '').replace(/[^a-z0-9]+/g, '-');
const ORLA = '<svg class="gama-orla" viewBox="0 0 240 24" aria-hidden="true"><path d="M4 12H96M144 12H236" stroke="currentColor" stroke-width="1"/><circle cx="100" cy="12" r="1.8" fill="currentColor"/><circle cx="140" cy="12" r="1.8" fill="currentColor"/><path d="M120 3c-6 4-9 7-9 9s3 5 9 9c6-4 9-7 9-9s-3-5-9-9z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M120 6v12" stroke="currentColor" stroke-width="1"/><path d="M108 12c-3-3-6-4-8-4M132 12c3-3 6-4 8-4M108 12c-3 3-6 4-8 4M132 12c3 3 6 4 8 4" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
/* Colecciones "tapadas" (antes del destape): una tarjeta por coleccion, sin
   nombres ni fotos nitidas de los jabones, con pistas y el "Avisame". */
const TEASER = {
  'Colección Raíces': { lema: 'Tres jabones que nacen de la tierra.', pistas: [['🌾', 'Calma'], ['🌺', 'Luz'], ['🌿', 'Frescura']] },
  'Colección Caprichos': { lema: 'Caprichos para los sentidos.', pistas: [['🍂', 'Otoño'], ['🍷', 'Brindis'], ['💜', 'Dulzura'], ['🎄', 'Navidad']] },
};
const DESTAPE = 'Se desvela el lunes 7 de diciembre';
const FECHA_DESTAPE = '2026-12-07T00:00:00+01:00';
/* El lunes se destapa solo: el navegador cambia la tarjeta por los jabones. */
const SCRIPT_DESTAPE = `    <script>(function(){if(Date.now()<Date.parse('${FECHA_DESTAPE}'))return;document.querySelectorAll('.gama-tapada').forEach(function(e){e.remove()});document.querySelectorAll('.gama-real[hidden]').forEach(function(e){e.hidden=false});})();</script>
`;
const teaserGama = (g, ps) => {
  const t = TEASER[g] || { lema: '', pistas: [] };
  const sl = slugGama(g);
  return `    <section class="familia-gama gama-${esc(sl)} gama-tapada" id="coleccion-${esc(sl)}" aria-label="${esc(g)} · Próximamente">
      <div class="teaser-fondo" aria-hidden="true">${ps.map(p => `<img src="${esc(rel(p.image))}" alt="" loading="lazy" width="300" height="300">`).join('')}</div>
      <div class="teaser-cuerpo">
        <span class="gama-kicker">✦ Muy pronto ✦</span>
        <h2><span class="gama-pre">Colección</span> <span class="gama-nombre">${esc(g.replace(/^Colección\s+/i, ''))}</span></h2>
        ${ORLA}
        <p class="teaser-lema">${esc(t.lema)}</p>
        <ul class="teaser-pistas">${t.pistas.map(([e, x]) => `<li><span class="teaser-sello">${e}<b>?</b></span>${esc(x)}</li>`).join('')}</ul>
        <p class="teaser-fecha">${esc(DESTAPE)}</p>
        <div data-avisame="coleccion-${esc(sl)}"></div>
      </div>
    </section>
`;
};
const GAMAS = {
  'Colección Raíces': 'Ingredientes de la tierra para el cuidado de cada día: avena, flor de hibisco y planta de tomate. Pastillas grandes de 155 g con cordón de algodón para colgar.',
  'Colección Caprichos': 'Aromas golosos para darte un capricho en la ducha: calabaza y especias, melocotón y vino, caramelo de violeta y, solo esta Navidad, mazapán. 155 g, con cordón de algodón.',
};
function paginaFamilia(f) {
  const url = `${SITIO}/${f.ruta}/`;
  const prods = PRODUCTOS.filter(p => p.collection === f.coleccion);
  /* Gamas (p. ej. "Colección Raíces"): van primero, cada una con su titulo. */
  const gamas = [...new Set(prods.map(p => p.gama).filter(Boolean))];
  const sinGama = prods.filter(p => !p.gama);
  const vendibles = sinGama.filter(p => !p.proximamente);
  const resto = [...vendibles, ...sinGama.filter(p => p.proximamente)];
  const orden = [...gamas.flatMap(g => prods.filter(p => p.gama === g && !p.tapado)), ...resto];
  const conPrecio = p => typeof p.price === 'number' && isFinite(p.price) && p.price > 0;
  const realGama = (g, ps, oculto) => `    <section class="familia-gama gama-${esc(slugGama(g))} gama-real" aria-label="${esc(g)}"${oculto ? ' hidden' : ''}>
      <header class="gama-cab">
        <span class="gama-kicker">✦ Novedad ✦</span>
        <h2><span class="gama-pre">Colección</span> <span class="gama-nombre">${esc(g.replace(/^Colección\s+/i, ''))}</span></h2>
        ${ORLA}
        ${GAMAS[g] ? `<p>${esc(GAMAS[g])}</p>` : ''}
      </header>
      <div class="familia-grid">${ps.map(tarjeta).join('')}
      </div>
    </section>
`;
  const lista = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: f.h1,
    description: f.meta,
    url,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: orden.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO}/producto/${p.handle}/`, name: p.title })),
    },
  };
  const migas = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITIO + '/' },
      { '@type': 'ListItem', position: 2, name: 'Tienda', item: SITIO + '/tienda.html' },
      { '@type': 'ListItem', position: 3, name: f.h1, item: url },
    ],
  };
  const tarjeta = p => `
        <article class="familia-card">
          <a class="familia-img" href="/producto/${p.handle}/"><img src="${esc(rel(p.image))}" alt="${esc(p.title)}" loading="lazy" width="400" height="400"></a>
          <h3><a href="/producto/${p.handle}/">${esc(p.title)}</a></h3>
          ${(p.lema && !CLAIM_MEDICO.test(p.lema)) ? `<p class="familia-lema">${esc(p.lema)}</p>` : ''}
          ${conPrecio(p)
            ? `<p class="familia-precio" data-precio-handle="${p.handle}">${Number(p.price).toFixed(2).replace('.', ',')} €</p>${p.lanzamiento ? '<p class="sello-lanzamiento">✦ Precio de lanzamiento</p>' : ''}`
            : '<p class="familia-precio">Precio por confirmar</p>'}
          ${p.proximamente
            ? (p.gama
              ? `<span class="familia-prox">Próximamente</span>
          <a class="btn btn-secundario btn-sm btn-bloque" href="/producto/${p.handle}/#avisar">🔔 Avísame cuando salga</a>`
              : '<button class="btn btn-secundario btn-sm btn-bloque" disabled>Próximamente</button>')
            : `<button class="btn btn-primario btn-sm btn-bloque" data-comprar-handle="${p.handle}" onclick="anadirDesdeFicha('${p.handle}')">Añadir al carrito</button>`}
        </article>`;
  const otras = FAMILIAS.filter(x => x !== f);
  /* "Combina con": familias o productos complementarios (campo relacionadas
     de familias.js). 'producto:<handle>' enlaza a una ficha suelta, para las
     familias de un solo producto (sales de Epsom, cera). */
  const combina = (f.relacionadas || []).map(r => {
    if (r.startsWith('producto:')) {
      const p = PRODUCTOS.find(x => x.handle === r.slice(9));
      return p ? `<a href="/producto/${p.handle}/">${esc(p.title)}</a>` : '';
    }
    const o = FAMILIAS.find(x => x.coleccion === r);
    return o ? `<a href="/${o.ruta}/">${esc(o.h1)}</a>` : '';
  }).filter(Boolean);
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(f.titulo)} · Savia de Alma</title>
  <meta name="description" content="${esc(f.meta)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(f.titulo)} · Savia de Alma">
  <meta property="og:description" content="${esc(f.meta)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(abs((vendibles[0] || orden[0]).image))}">
  <link rel="stylesheet" href="/assets/css/styles.css?v=${V}">
  <link rel="stylesheet" href="/assets/css/ficha.css?v=${V}">
  <link rel="icon" href="/assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <script type="application/ld+json">${JSON.stringify(lista)}</script>
  <script type="application/ld+json">${JSON.stringify(migas)}</script>
</head>
<body>
${CABECERA}

  <main class="contenedor ficha familia">
    <nav class="ficha-migas" aria-label="Migas de pan">
      <a href="/index.html">Inicio</a> › <a href="/tienda.html">Tienda</a> › <span>${esc(f.h1)}</span>
    </nav>

    <header class="familia-cab">
      <h1>${esc(f.h1)}</h1>
      ${f.intro.map(t => `<p>${esc(t)}</p>`).join('\n      ')}
    </header>

${gamas.map(g => { const ps = prods.filter(p => p.gama === g); return ps.every(p => p.tapado) ? teaserGama(g, ps) + realGama(g, ps, true) : realGama(g, ps, false); }).join('')}${gamas.some(g => prods.filter(p => p.gama === g).every(p => p.tapado)) ? SCRIPT_DESTAPE : ''}${gamas.length ? `    <h2 class="familia-gama-resto">Todos nuestros jabones</h2>
` : ''}    <section class="familia-grid" aria-label="${esc(f.h1)}">${resto.map(tarjeta).join('')}
    </section>

    ${(f.elegir && f.elegir.length) ? `<section class="ficha-bloque">
      <h2>Cómo elegir</h2>
      <ul>
        ${f.elegir.map(t => `<li>${esc(t)}</li>`).join('\n        ')}
      </ul>
    </section>` : ''}

    ${f.uso ? `<section class="ficha-bloque"><h2>Cómo se usa</h2><p>${esc(f.uso)}</p></section>` : ''}

    ${(f.preguntas && f.preguntas.length) ? `<section class="ficha-bloque familia-faq">
      <h2>Preguntas frecuentes</h2>
      ${f.preguntas.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </section>` : ''}

    ${combina.length ? `<section class="ficha-bloque">
      <h2>Combina con</h2>
      <p class="familia-otras">${combina.join(' · ')}</p>
    </section>` : ''}

    <section class="ficha-bloque">
      <h2>Más cosmética sólida</h2>
      <p class="familia-otras">${otras.map(o => `<a href="/${o.ruta}/">${esc(o.h1)}</a>`).join(' · ')}</p>
    </section>

    <p class="ficha-volver"><a href="/tienda.html">← Ver toda la tienda</a></p>
  </main>

${PIE}
</body>
</html>
`;
}
for (const f of FAMILIAS) {
  const dir = path.join(RAIZ, f.ruta);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), paginaFamilia(f));
}

/* --- escribir fichas --- */
/* Mientras una coleccion esta tapada, su ficha no se indexa y lleva a la
   tarjeta de la coleccion en la pagina de la familia. */
const fichaTapada = (p) => {
  const fam = FAMILIAS.find(f => f.coleccion === p.collection);
  const dest = `/${fam ? fam.ruta : ''}/#coleccion-${slugGama(p.gama || '')}`;
  return ficha(p).replace('<head>', `<head>\n  <script>if(Date.now()<Date.parse('${FECHA_DESTAPE}'))location.replace(${JSON.stringify(dest)});</script>`);
};
const puenteTapado = (p) => {
  const fam = FAMILIAS.find(f => f.coleccion === p.collection);
  const dest = `/${fam ? fam.ruta : ''}/#coleccion-${slugGama(p.gama || '')}`;
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="robots" content="noindex, follow">
<title>${esc(p.gama || 'Próximamente')} · Próximamente | Savia de Alma</title>
<meta http-equiv="refresh" content="0; url=${dest}"><link rel="canonical" href="${SITIO}${dest.split('#')[0]}">
<script>location.replace(${JSON.stringify(dest)});</script></head>
<body><p><a href="${dest}">${esc(p.gama || 'Próximamente')}: muy pronto</a></p></body></html>
`;
};
let n = 0;
for (const p of PRODUCTOS) {
  const dir = path.join(RAIZ, 'producto', p.handle);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), p.tapado ? fichaTapada(p) : ficha(p));
  n++;
}

/* --- indice estatico de productos dentro de tienda.html ---
   La rejilla de la tienda la pinta app.js en el navegador. Este indice va
   ya escrito en el HTML (dentro de #catalogo, que app.js sustituye al
   cargar), para que Google y cualquier navegador sin JavaScript encuentren
   un enlace normal a la ficha de cada producto. */
{
  const ruta = path.join(RAIZ, 'tienda.html');
  const html = fs.readFileSync(ruta, 'utf8');
  const INI = '<!-- INDICE-PRODUCTOS:INICIO -->', FIN = '<!-- INDICE-PRODUCTOS:FIN -->';
  const a = html.indexOf(INI), b = html.indexOf(FIN);
  if (a < 0 || b < a) throw new Error('tienda.html: faltan los marcadores del indice de productos');
  const cols = (DATA.collections || []).map(col => {
    const items = PRODUCTOS.filter(p => p.collection === col.slug && !p.tapado);
    if (!items.length) return '';
    const fam = FAMILIA_DE[col.slug];
    const h2 = fam ? `<a href="/${fam.ruta}/">${esc(col.name)}</a>` : esc(col.name);
    return `\n    <section class="seccion contenedor indice-coleccion">\n      <h2>${h2}</h2>\n      <ul>\n`
      + items.map(p => `        <li><a href="/producto/${p.handle}/">${esc(p.title)}</a></li>`).join('\n')
      + `\n      </ul>\n    </section>`;
  }).join('');
  const rutas = `\n    <script>window.SAVIA_FAMILIAS = ${JSON.stringify(Object.fromEntries(FAMILIAS.map(f => [f.coleccion, { ruta: '/' + f.ruta + '/', nombre: f.h1 }])))};</script>`;
  fs.writeFileSync(ruta, html.slice(0, a + INI.length) + rutas + cols + '\n  ' + html.slice(b));
}

/* --- Rituales de 4 y selector "Encuentra tu ritual" ---
   El contenido lo pinta assets/js/rituales.js (datos y precios en vivo,
   con el 3+1 calculado igual que el carrito). Aqui va el esqueleto, los
   textos para buscadores y una version sin JavaScript con enlaces. */
function paginaRitual({ ruta, titulo, meta, h1, intro, contId, sinJs }) {
  const url = `${SITIO}/${ruta}/`;
  const migas = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITIO + '/' },
      { '@type': 'ListItem', position: 2, name: h1, item: url },
    ],
  };
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(titulo)} · Savia de Alma</title>
  <meta name="description" content="${esc(meta)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(titulo)} · Savia de Alma">
  <meta property="og:description" content="${esc(meta)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITIO}/assets/img/products/exfoliante-cafe-coco.jpg">
  <link rel="stylesheet" href="/assets/css/styles.css?v=${V}">
  <link rel="stylesheet" href="/assets/css/ficha.css?v=${V}">
  <link rel="icon" href="/assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <script type="application/ld+json">${JSON.stringify(migas)}</script>
</head>
<body>
${CABECERA}

  <main class="contenedor ficha familia ritual-pagina">
    <nav class="ficha-migas" aria-label="Migas de pan">
      <a href="/index.html">Inicio</a> › <span>${esc(h1)}</span>
    </nav>
    <header class="familia-cab">
      <p class="ritual-eyebrow">Un momento para ti</p>
      <h1>${esc(h1)}</h1>
      ${intro.map(t => `<p>${t}</p>`).join('\n      ')}
    </header>
    <ul class="ritual-escala" aria-label="Cómo funciona el 3+1">
      <li><strong>4</strong> productos <span>1 gratis</span></li>
      <li><strong>8</strong> productos <span>2 gratis</span></li>
      <li><strong>12</strong> productos <span>3 gratis</span></li>
    </ul>
    <div id="${contId}" class="ritual-cont">
${sinJs}
    </div>
    <p class="ritual-legal">En cada grupo de 4 productos, el de menor precio va de regalo. Se aplica solo en el carrito. Envío incluido desde 20 €. <a href="/condiciones-venta.html">Condiciones</a>.</p>
  </main>

${PIE.replace('<script src="/assets/js/menu.js', `<script src="/assets/js/rituales.js?v=${V}"></script>\n  <script src="/assets/js/menu.js`)}
</body>
</html>
`;
}
{
  const enl = h => { const p = PRODUCTOS.find(x => x.handle === h); return p ? `<a href="/producto/${h}/">${esc(p.title)}</a>` : ''; };
  const RITUALES_TXT = [
    ['Calma al final del día', ['jabon-lavanda', 'champu-indigo-lavanda', 'limpiador-facial-rosa-mosqueta', 'sales-epsom-500']],
    ['Mañanas con energía', ['champu-cafeina-canela', 'jabon-naranja-canela', 'desodorante-pomelo', 'limpiador-facial-aloe-pepino']],
    ['Un momento para ti', ['exfoliante-cafe-coco', 'jabon-karite', 'limpiador-facial-rosa-mosqueta', 'jabon-aceite-arroz']],
    ['Ritual capilar', ['champu-avena-almendra', 'champu-cacao', 'acondicionador-almendra', 'cera-peinado']],
    ['Ritual de afeitado', ['espuma-afeitar-avellana', 'champu-barba-carbon', 'jabon-carbon-activo', 'desodorante-madera']],
  ];
  const sinJsRituales = RITUALES_TXT.map(([n, hs]) =>
    `      <section class="ficha-bloque"><h2>${esc(n)}</h2><ul>${hs.map(h => `<li>${enl(h)}</li>`).join('')}</ul></section>`).join('\n');
  fs.mkdirSync(path.join(RAIZ, 'rituales'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'rituales', 'index.html'), paginaRitual({
    ruta: 'rituales',
    titulo: 'Rituales de cosmética sólida · Packs de 4 con el 3+1',
    meta: 'Rituales de 4 productos de cosmética sólida hecha a mano en España. Elige uno, cambia lo que quieras y el de menor precio va de regalo.',
    h1: 'Rituales de 4',
    intro: [
      'Cuidas de todo el mundo. ¿Y de ti, cuándo? Hemos juntado cuatro productos que se entienden bien entre ellos para que no tengas que pensarlo.',
      'Cambia cualquiera por otro de su misma familia: el precio se recalcula al momento y, con el 3+1, <strong>el de menor precio va de regalo</strong>.',
      '🎁 ¿Es para regalar? Llega en caja de regalo y, al pagar, puedes añadir <strong>una tarjeta con tu mensaje, incluida</strong>.',
    ],
    contId: 'rituales-lista',
    sinJs: sinJsRituales,
  }));
  fs.mkdirSync(path.join(RAIZ, 'encuentra-tu-ritual'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'encuentra-tu-ritual', 'index.html'), paginaRitual({
    ruta: 'encuentra-tu-ritual',
    titulo: 'Encuentra tu ritual · Qué champú o jabón sólido elegir',
    meta: 'Tres preguntas para elegir tu champú sólido, jabón artesanal o limpiador facial según tu cabello, tu piel y los aromas que te gustan.',
    h1: 'Encuentra tu ritual',
    intro: [
      'Tres preguntas y te decimos qué productos encajan contigo: qué quieres cuidar, cómo es tu cabello o tu piel y qué aromas te gustan.',
    ],
    contId: 'selector-ritual',
    sinJs: `      <p>Elige por familia: ${FAMILIAS.map(f => `<a href="/${f.ruta}/">${esc(f.h1)}</a>`).join(' · ')}.</p>`,
  }));
  n += 2;
}

/* --- sitemap: paginas fijas + una por producto --- */
const FIJAS = ['/', '/tienda.html', '/envios.html', '/devoluciones.html',
  '/condiciones-venta.html', '/aviso-legal.html', '/privacidad.html', '/accesibilidad.html',
  '/ritual-de-calma', '/rituales/', '/encuentra-tu-ritual/', '/ideas-regalo/'];
const hoy = new Date().toISOString().slice(0, 10);
const urls = [
  ...FIJAS.map(u => ({ loc: SITIO + u, pri: u === '/' ? '1.0' : '0.6' })),
  ...FAMILIAS.map(f => ({ loc: `${SITIO}/${f.ruta}/`, pri: '0.9' })),
  ...PRODUCTOS.filter(p => !p.tapado).map(p => ({ loc: `${SITIO}/producto/${p.handle}/`, pri: '0.8' })),
];
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${hoy}</lastmod>\n    <priority>${u.pri}</priority>\n  </url>`).join('\n')
  + `\n</urlset>\n`);

/* --- feed-google.xml: catalogo para Google Merchant Center (fichas gratuitas
   en Google Shopping). Mismos precios que la web; durante la campaña va el
   precio rebajado como sale_price con sus fechas, igual que en precios.js. --- */
const CAMPANA_FEED = { pct: 20, desde: '2026-11-20T00:00:00+01:00', hasta: '2026-11-30T23:59:59+01:00' };
const xml = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enFeed = PRODUCTOS.filter(p => !p.proximamente && typeof p.price === 'number' && isFinite(p.price) && p.price > 0);
const itemFeed = (p) => {
  const imgs = (p.images && p.images.length ? p.images : [p.image]).filter(Boolean).map(abs);
  const precio = Number(p.price);
  const rebajado = Math.round(precio * (1 - CAMPANA_FEED.pct / 100) * 100) / 100;
  const desc = (p.descripcion || [p.short].concat(p.bullets || []).join('. ') || p.title).replace(/\s+/g, ' ').trim().slice(0, 4900);
  const envio = precio >= ENVIO.gratisDesde ? 0 : ENVIO.peninsula;
  return `    <item>
      <g:id>${xml(p.sku || p.handle)}</g:id>
      <g:title>${xml(p.title)}</g:title>
      <g:description>${xml(desc)}</g:description>
      <g:link>${SITIO}/producto/${p.handle}/</g:link>
      <g:image_link>${xml(imgs[0])}</g:image_link>
${imgs.slice(1, 10).map(i => `      <g:additional_image_link>${xml(i)}</g:additional_image_link>`).join('\n')}
      <g:availability>in_stock</g:availability>
      <g:price>${precio.toFixed(2)} EUR</g:price>
${Date.now() < Date.parse(CAMPANA_FEED.hasta) ? `      <g:sale_price>${rebajado.toFixed(2)} EUR</g:sale_price>
      <g:sale_price_effective_date>${CAMPANA_FEED.desde}/${CAMPANA_FEED.hasta}</g:sale_price_effective_date>
` : ''}      <g:brand>Savia de Alma</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:mpn>${xml(p.sku || p.handle)}</g:mpn>
      <g:product_type>${xml(p.collectionName || p.type || '')}</g:product_type>
      <g:shipping><g:country>ES</g:country><g:service>Estándar península</g:service><g:price>${envio.toFixed(2)} EUR</g:price></g:shipping>
    </item>`;
};
fs.writeFileSync(path.join(RAIZ, 'feed-google.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>Savia de Alma</title>\n    <link>${SITIO}/</link>\n    <description>Cosmética sólida natural hecha a mano en España</description>\n`
  + enFeed.map(itemFeed).join('\n') + `\n  </channel>\n</rss>\n`);
console.log(`feed-google.xml con ${enFeed.length} productos`);

/* --- llms.txt: resumen legible por asistentes de IA --- */
/* Solo los cosmeticos: en un cepillo o una jabonera la pregunta vegano/no
   vegano no aplica, y afirmarlo sin saberlo seria inventarselo. */
const COSMETICOS = PRODUCTOS.filter(p => p.collection !== 'accesorios');
const noVeg = COSMETICOS.filter(p => p.vegano === false).map(p => p.title);
fs.writeFileSync(path.join(RAIZ, 'llms.txt'),
`# Savia de Alma

> Cosmetica solida natural y artesanal, hecha a mano en Espana.
> Cruelty free, sin plastico y zero waste.

Tienda oficial: ${SITIO}/tienda.html

## Sobre la marca
- ${PRODUCTOS.length} productos: jabones, champus solidos, acondicionadores,
  desodorantes, exfoliantes, limpiadores faciales, depilacion y afeitado.
- Elaboracion artesanal en Espana, saponificacion en frio.
- Cruelty free. ${COSMETICOS.length - noVeg.length} de ${COSMETICOS.length} cosmeticos son veganos.
- NO son veganos: ${noVeg.join('; ')}.
- Envio a peninsula desde la web. Venta en Amazon.es para el resto de Europa.

## Productos
${PRODUCTOS.filter(p => !p.tapado).map(p => {
  const precio = (typeof p.price === 'number' && isFinite(p.price) && p.price > 0)
    ? ` ${Number(p.price).toFixed(2)} EUR`
    : ' Proximamente, precio sin confirmar.';
  return `- [${p.title}](${SITIO}/producto/${p.handle}/): ${p.short || ''}${precio}`;
}).join('\n')}
`);

console.log(`${n} fichas generadas`);
console.log(`${FAMILIAS.length} paginas de familia`);
console.log(`sitemap.xml con ${urls.length} URLs`);
console.log(`llms.txt escrito (${PRODUCTOS.length - noVeg.length}/${PRODUCTOS.length} veganos)`);
