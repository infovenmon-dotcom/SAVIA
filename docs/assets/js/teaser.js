/* Tarjetas "Colección … · Muy pronto" para la tienda y la portada mientras
   una colección está tapada (products.js: tapado + destape). */
(function () {
  var css = '.teaser-card{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:6px;min-height:340px;padding:26px 16px;border-radius:18px;overflow:hidden;color:#f3ead2;text-decoration:none;background:#1f2e1a center/cover no-repeat;border:1px solid rgba(217,178,90,.6);box-shadow:0 14px 34px rgba(30,25,10,.25),inset 0 0 0 5px rgba(217,178,90,.16);transition:transform .25s,box-shadow .25s}' +
    '.teaser-card:hover{transform:translateY(-4px);box-shadow:0 20px 44px rgba(30,25,10,.32),inset 0 0 0 5px rgba(217,178,90,.22)}' +
    '.teaser-card::before{content:"";position:absolute;inset:0;background:radial-gradient(75% 65% at 50% 50%,rgba(10,10,5,.62),rgba(10,10,5,.15) 85%)}' +
    '.teaser-card>*{position:relative}' +
    '.teaser-card .tc-k{font-size:.66rem;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:#d9b25a}' +
    '.teaser-card .tc-pre{font-family:"Playfair Display",Georgia,serif;font-size:.78rem;letter-spacing:.34em;text-transform:uppercase}' +
    '.teaser-card .tc-n{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:700;font-size:2.5rem;line-height:1.05;background:linear-gradient(180deg,#fff6dc 0%,#d9b25a 60%,#a97c2c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 8px rgba(0,0,0,.5))}' +
    '.teaser-card .tc-l{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-size:.95rem;margin:2px 0 6px;text-shadow:0 1px 6px rgba(0,0,0,.6)}' +
    '.teaser-card .tc-f{display:inline-block;padding:6px 12px;border-radius:999px;background:linear-gradient(180deg,#f0d48a,#d9b25a);color:#2b2210;font-size:.74rem;font-weight:700}' +
    '.teaser-card .tc-b{margin-top:8px;font-size:.8rem;font-weight:700;color:#fff;border-bottom:1px solid rgba(217,178,90,.8);padding-bottom:1px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var INFO = {
    'Colección Raíces': { slug: 'raices', lema: 'Huele a campo, a huerto y a casa del pueblo', fondo: '#1f2e1a' },
    'Colección Caprichos': { slug: 'caprichos', lema: 'Huele a tardes de otoño y a dulces de la infancia', fondo: '#3a1220' }
  };
  function gamasTapadas() {
    var ps = (window.SAVIA_DATA && SAVIA_DATA.products) || [];
    var out = [];
    ps.forEach(function (p) {
      if (p.gama && p.tapado && Date.now() < Date.parse(p.destape || 0) && out.indexOf(p.gama) < 0) out.push(p.gama);
    });
    return out;
  }
  function cards() {
    return gamasTapadas().map(function (g) {
      var i = INFO[g] || { slug: '', lema: '', fondo: '#333' };
      var img = '/assets/img/colecciones/' + i.slug + '-alto.webp';
      return '<a class="teaser-card" href="/jabon-artesanal/#coleccion-' + i.slug + '" style="background-color:' + i.fondo + ';background-image:url(\'' + img + '\')">' +
        '<span class="tc-k">✦ Muy pronto ✦</span><span class="tc-pre">Colección</span>' +
        '<span class="tc-n">' + g.replace(/^Colección\s+/i, '') + '</span>' +
        '<span class="tc-l">' + i.lema + '</span>' +
        '<span class="tc-f">Se desvela el lunes 7 de diciembre</span>' +
        '<span class="tc-b">🔔 Avísame cuando salga</span></a>';
    }).join('');
  }
  window.SaviaTeaser = { cards: cards, activo: function () { return gamasTapadas().length > 0; } };
})();
