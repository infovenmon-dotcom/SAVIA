/* ---------- Ventana de regalo de bienvenida (newsletter + 10 %) ----------
   Aparece a los 5 s (o al instante si se llega desde un anuncio: ?regalo,
   utm_source=tiktok/instagram/facebook). Pide el email, lo envía al Worker
   (/subscribe → correo de bienvenida + Brevo) y aplica REGALATE10 en el carrito.
   No vuelve a salir a quien se apuntó, ni durante 7 días a quien la cerró. */
(function () {
  var KEY = 'savia_regalo_popup';
  var CODIGO = 'REGALATE10';
  function estado() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  // Sorteo Black Friday (hasta el lunes 9/11 23:59): la ventana y la cinta lo anuncian.
  var SORTEO_FIN = Date.parse('2026-11-09T23:59:59+01:00');
  // Acceso anticipado al Black Friday para suscriptores (10/11 → 20/11): quien se apunta recibe su acceso al momento.
  var ACC_INI = Date.parse('2026-11-10T00:00:00+01:00'), ACC_FIN = Date.parse('2026-11-20T00:00:00+01:00');
  function enAcceso() { var n = Date.now(); return n >= ACC_INI && n < ACC_FIN; }
  function enSorteo() { return Date.now() < SORTEO_FIN && !(typeof campanaActiva === 'function' && campanaActiva()); }
  function yaEnSorteo() { try { return !!localStorage.getItem('savia_sorteo'); } catch (e) { return false; } }
  var st = estado();
  var noMostrar = !!(st && (st.suscrito || (st.cerrado && Date.now() - st.cerrado < 7 * 864e5)));
  // Durante la campaña (Black Friday) no hay regalo de bienvenida.
  if (typeof campanaActiva === 'function' && campanaActiva()) noMostrar = true;

  var css = '' +
    '.rg-fondo{position:fixed;inset:0;background:rgba(20,30,25,.55);display:flex;align-items:center;justify-content:center;padding:18px;z-index:9999;opacity:0;transition:opacity .25s}' +
    '.rg-fondo.rg-on{opacity:1}' +
    '.rg-caja{position:relative;background:#F7F2EC;border-radius:20px;max-width:380px;width:100%;padding:26px 22px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:"DM Sans",-apple-system,Segoe UI,Roboto,sans-serif;color:#2b2b2b;transform:translateY(14px);transition:transform .25s}' +
    '.rg-on .rg-caja{transform:none}' +
    '.rg-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(0,0,0,.08);font-size:30px;line-height:44px;text-align:center;color:#333;cursor:pointer;padding:0;z-index:2}' +
    '.rg-tag{display:inline-block;background:#1D6B50;color:#fff;font-weight:700;font-size:13px;letter-spacing:.06em;padding:5px 12px;border-radius:99px}' +
    '.rg-tit{font-family:"Playfair Display",Georgia,serif;font-size:27px;line-height:1.15;margin:12px 0 6px;color:#1D6B50}' +
    '.rg-sub{font-size:15px;line-height:1.4;margin:0 0 12px}' +
    '.rg-imgs{display:flex;gap:10px;justify-content:center;margin:4px 0 12px}' +
    '.rg-imgs img{width:96px;height:96px;object-fit:cover;border-radius:14px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.12)}' +
    '.rg-plus{font-size:20px;align-self:center;color:#B8860B;font-weight:700}' +
    '.rg-diez{font-size:15px;margin:0 0 14px}.rg-diez b{color:#B8860B;font-size:18px}' +
    '.rg-form{display:flex;flex-direction:column;gap:9px}' +
    '.rg-form input{font:inherit;font-size:16px;padding:13px 14px;border:1.5px solid #cfc6ba;border-radius:12px;background:#fff;width:100%;box-sizing:border-box}' +
    '.rg-form button,.rg-btn{font:inherit;font-weight:700;font-size:16px;padding:14px;border:0;border-radius:12px;background:#1D6B50;color:#fff;cursor:pointer;text-decoration:none;display:block}' +
    '.rg-legal{font-size:11.5px;color:#777;margin:10px 0 0}.rg-legal a{color:#777}' +
    '.rg-negro{background:#0b0b0b;color:#eee;border:1.5px solid #C9A227}' +
    '.rg-negro .rg-x{color:#eee;background:rgba(255,255,255,.15)}' +
    '.rg-bf{font-family:"Playfair Display",Georgia,serif;font-weight:700;font-size:46px;line-height:.98;letter-spacing:.05em;color:#E0B83A;margin:4px 0 2px;text-transform:uppercase}' +
    '.rg-bf-s{font-size:12px;font-weight:800;letter-spacing:.32em;color:#fff;margin:0}' +
    '.rg-negro .rg-tit{color:#fff;font-size:23px;margin:10px 0 6px}' +
    '.rg-negro .rg-sub strong{color:#E0B83A}' +
    '.rg-sep{border:0;border-top:1px solid #333;margin:12px 0}' +
    '.rg-negro .rg-imgs img{width:78px;height:78px}' +
    '.rg-negro .rg-diez b{color:#E0B83A}' +
    '.rg-negro .rg-form input{border-color:#444}' +
    '.rg-negro .rg-form button,.rg-negro .rg-btn{background:#E0B83A;color:#0b0b0b}' +
    '.rg-negro .rg-tag{background:#E0B83A!important;color:#0b0b0b}' +
    '.rg-negro .rg-legal,.rg-negro .rg-legal a{color:#999}' +
    '.rg-ok{display:none}.rg-hecho .rg-ok{display:block}.rg-hecho .rg-pedir{display:none}' +
    /* Cinta de la esquina: la oferta se queda "aparcada" tras cerrar la ventana */
    '.rg-cinta{position:fixed;left:0;bottom:0;width:150px;height:150px;overflow:hidden;z-index:110;pointer-events:none}' +
    '.rg-cinta-b{position:absolute;left:-62px;bottom:38px;width:240px;transform:rotate(45deg);background:#0b0b0b;color:#fff;border:0;font:800 13px/1.2 "DM Sans",-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.04em;text-align:center;padding:10px 0;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer;pointer-events:auto}' +
    '.rg-cinta-b b{color:#E8C76A}' +
    '.rg-cinta-x{position:absolute;left:84px;bottom:84px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:#143228;color:#fff;font:700 15px/1 sans-serif;display:grid;place-items:center;cursor:pointer;pointer-events:auto;box-shadow:0 2px 8px rgba(0,0,0,.3)}' +
    'body.con-cinta .a11y-btn{bottom:150px}body.con-cinta .a11y-panel{bottom:210px}' +
    '@media (prefers-reduced-motion:no-preference){.rg-cinta-b{animation:rgCinta .5s ease-out}}' +
    '@keyframes rgCinta{from{transform:rotate(45deg) translateY(40px);opacity:0}to{transform:rotate(45deg);opacity:1}}';

  function ponerCss() {
    if (document.getElementById('rg-css')) return;
    var s = document.createElement('style'); s.id = 'rg-css'; s.textContent = css; document.head.appendChild(s);
  }
  /* Cinta "−10 % + regalo" en la esquina inferior izquierda. Sale cuando el
     cliente ha cerrado la ventana sin apuntarse; al tocarla se vuelve a abrir.
     Con su ✕ se quita durante esta visita. No sale a quien ya se apuntó, ni
     durante la campaña (Black Friday), ni en el panel. */
  function cintaPermitida() {
    var e = estado() || {};
    if (/admin\.html/.test(location.pathname) || /\/sorteo\//.test(location.pathname)) return false;
    if (enSorteo()) { if (yaEnSorteo()) return false; }
    else if (e.suscrito) return false;
    if (typeof campanaActiva === 'function' && campanaActiva()) return false;
    try { if (sessionStorage.getItem('savia_cinta_off')) return false; } catch (er) {}
    return true;
  }
  function quitarCinta() {
    var c = document.querySelector('.rg-cinta'); if (c) c.remove();
    document.body.classList.remove('con-cinta');
  }
  function ponerCinta() {
    return; // Cinta diagonal del −10 % retirada (22/12): demasiadas interrupciones a la vez en la portada.
    if (!cintaPermitida() || document.querySelector('.rg-cinta, .rg-fondo')) return;
    ponerCss();
    var c = document.createElement('div');
    c.className = 'rg-cinta';
    c.innerHTML = (enSorteo()
        ? '<button class="rg-cinta-b" type="button" aria-label="Participa en el sorteo de una caja regalo con 4 productos">🎁 <b>SORTEO</b> · PARTICIPA</button>'
        : (enAcceso() ? '<button class="rg-cinta-b" type="button" aria-label="El Black Friday ya ha empezado para suscriptores: apúntate y recibe tu acceso">🖤 <b>BLACK FRIDAY YA</b> · HASTA −40 %</button>' : '<button class="rg-cinta-b" type="button" aria-label="¿Es tu primera compra? Apúntate a la newsletter y llévate un 10 % de descuento">🎁 <b>¿PRIMERA COMPRA?</b> · −10 %</button>')) +
      '<button class="rg-cinta-x" type="button" aria-label="Ocultar la oferta">×</button>';
    document.body.appendChild(c);
    document.body.classList.add('con-cinta');
    c.querySelector('.rg-cinta-b').onclick = function () {
      // Quien ya es suscriptor va directo a la página del sorteo (allí suma sus redes).
      if (enSorteo() && (estado() || {}).suscrito) { location.href = '/sorteo/?utm_source=web_cinta'; return; }
      quitarCinta(); crear();
    };
    c.querySelector('.rg-cinta-x').onclick = function () {
      try { sessionStorage.setItem('savia_cinta_off', '1'); } catch (er) {}
      quitarCinta();
    };
  }
  window.saviaCinta = ponerCinta;

  function crear() {
    if (document.querySelector('.rg-fondo')) return;
    quitarCinta();
    ponerCss();
    var tienda = /tienda\.html/.test(location.pathname);
    var d = document.createElement('div');
    d.className = 'rg-fondo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', enSorteo() ? 'Sorteo de una caja regalo' : 'Regalo de bienvenida');
    d.innerHTML =
      '<div class="rg-caja' + (enSorteo() || enAcceso() ? ' rg-negro' : '') + '">' +
        '<button class="rg-x" type="button" aria-label="Cerrar">×</button>' +
        (enSorteo() ?
        '<div class="rg-pedir">' +
          '<p class="rg-bf-s">🎁 SORTEO BLACK FRIDAY</p>' +
          '<div class="rg-bf" style="font-size:34px">Gana una caja regalo</div>' +
          '<h2 class="rg-tit" style="margin-top:4px">con 4 productos a tu elección</h2>' +
          '<img src="/assets/img/bf/premio-4.jpg" alt="Jabones, champús, acondicionadores y desodorantes sólidos" style="width:100%;height:auto;border-radius:12px;margin:4px 0 10px">' +
          '<p class="rg-sub">Apúntate gratis y entras en el sorteo del <strong>martes 10 de noviembre</strong>. Además: <strong>acceso anticipado</strong> al Black Friday y, si quieres probarnos ya, <strong>regalo + 10 %</strong> en tu primer pedido.</p>' +
          '<form class="rg-form rg-form-sorteo"><input type="email" name="email" required placeholder="Tu email" autocomplete="email" inputmode="email">' +
            '<label style="display:flex;gap:8px;align-items:flex-start;text-align:left;font-size:12px;line-height:1.4;color:#bbb"><input type="checkbox" name="acepta" style="width:18px;height:18px;margin:1px 0 0;flex:0 0 auto;accent-color:#E0B83A"> <span>Acepto las <a href="/sorteo/bases/" target="_blank" style="color:#E0B83A">bases</a> y suscribirme a la newsletter (te das de baja cuando quieras).</span></label>' +
            '<button type="submit">Participar</button><p class="rg-err" style="color:#ffb4a8;font-size:13px;margin:0;min-height:1em"></p></form>' +
          '<p class="rg-legal">Suma +2 participaciones siguiéndonos: <a href="/sorteo/?utm_source=web_ventana">ver el sorteo</a>.</p>' +
        '</div>' +
        '<div class="rg-ok">' +
          '<span class="rg-tag">✓ ¡ESTÁS DENTRO!</span>' +
          '<div class="rg-bf rg-n" style="font-size:56px;margin-top:10px">1</div>' +
          '<h2 class="rg-tit rg-nt">participación en el sorteo</h2>' +
          '<p class="rg-sub">Suma <strong>+1 por Instagram y +1 por TikTok</strong> siguiéndonos e indicando tu usuario en la página del sorteo. Y si quieres probarnos ya, tu <strong>10 % está aplicado</strong> en el carrito.</p>' +
          '<a class="rg-btn" href="/sorteo/?utm_source=web_ventana" style="margin-bottom:8px">Sumar participaciones</a>' +
          (tienda ? '<button class="rg-btn rg-seguir" type="button" style="background:#222;color:#E0B83A;width:100%">Seguir comprando</button>' : '<a class="rg-btn" href="tienda.html" style="background:#222;color:#E0B83A">Ir a la tienda</a>') +
        '</div>'
        :
        (enAcceso() ?
        '<div class="rg-pedir">' +
          '<p class="rg-bf-s">🖤 YA HA EMPEZADO · SOLO SUSCRIPTORES</p>' +
          '<div class="rg-bf">Black<br>Friday</div>' +
          '<h2 class="rg-tit">Hasta −40 %, 10 días antes que nadie</h2>' +
          '<p class="rg-sub">Nuestros suscriptores ya tienen abierto el Black Friday: <strong>−20 % en todo + 4×3</strong>. Apúntate y <strong>te enviamos tu acceso al momento</strong> a tu correo.</p>' +
          '<form class="rg-form"><input type="email" name="email" required placeholder="Tu email" autocomplete="email" inputmode="email"><button type="submit">Quiero mi acceso</button></form>' +
          '<p class="rg-legal">Un correo a la semana, sin spam. Te das de baja cuando quieras. <a href="privacidad.html">Privacidad</a></p>' +
        '</div>' +
        '<div class="rg-ok">' +
          '<span class="rg-tag">✓ ¡HECHO!</span>' +
          '<div class="rg-bf" style="font-size:40px;margin-top:10px">Black Friday</div>' +
          '<h2 class="rg-tit">¡Ya estás dentro!</h2>' +
          '<p class="rg-sub"><strong>Mira tu correo:</strong> te acabamos de enviar tu enlace de acceso al Black Friday (si no lo ves, revisa Promociones o Spam).</p>' +
          (tienda ? '<button class="rg-btn rg-seguir" type="button">Seguir comprando</button>' : '<a class="rg-btn" href="tienda.html">Ir a la tienda</a>') +
        '</div>'
        :
        /* Bienvenida: primera compra → newsletter + 10 % (REGALATE10). */
        '<div class="rg-pedir">' +
          '<span class="rg-tag">🎁 BIENVENIDA</span>' +
          '<h2 class="rg-tit">¿Es tu primera compra?</h2>' +
          '<p class="rg-sub">Déjanos tu correo, te apuntas a nuestra newsletter y te llevas un <strong>10 % de descuento</strong> en tu primer pedido.</p>' +
          '<p class="rg-diez"><b>−10 %</b> en tu primer pedido<br><span style="font-size:13px;color:#666">y además, el <b style="font-size:14px">4×3</b> de siempre en todos los productos</span></p>' +
          '<form class="rg-form"><input type="email" name="email" required placeholder="Tu email" autocomplete="email" inputmode="email"><button type="submit">Quiero mi 10 %</button></form>' +
          '<p class="rg-legal">Un correo a la semana, sin spam. Te das de baja cuando quieras. <a href="privacidad.html">Privacidad</a></p>' +
        '</div>' +
        '<div class="rg-ok">' +
          '<span class="rg-tag">✓ ¡HECHO!</span>' +
          '<h2 class="rg-tit">¡Bienvenida a Savia de Alma!</h2>' +
          '<p class="rg-sub">Tu <strong>10 % ya está aplicado</strong> en el carrito. También te lo hemos enviado a tu correo (si no lo ves, revisa Promociones o Spam).</p>' +
          (tienda ? '<button class="rg-btn rg-seguir" type="button">Seguir comprando</button>' : '<a class="rg-btn" href="tienda.html">Ir a la tienda</a>') +
        '</div>')) +
      '</div>';
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('rg-on'); });
    function cerrar() { if (!(estado() || {}).suscrito) guardar({ cerrado: Date.now() }); d.classList.remove('rg-on'); setTimeout(function () { d.remove(); ponerCinta(); }, 250); }
    d.querySelector('.rg-x').onclick = cerrar;
    d.addEventListener('click', function (e) { if (e.target === d) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    var seg = d.querySelector('.rg-seguir'); if (seg) seg.onclick = cerrar;
    var fs = d.querySelector('.rg-form-sorteo');
    if (fs) fs.onsubmit = function (e) {
      e.preventDefault();
      var email = (this.email.value || '').trim(), err = this.querySelector('.rg-err');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Revisa el email.'; return false; }
      if (!this.acepta.checked) { err.textContent = 'Para participar acepta las bases.'; return false; }
      err.textContent = '';
      var btn = this.querySelector('button'); btn.disabled = true; btn.textContent = 'Un momento…';
      var ep = ((window.SAVIA_CONFIG || {}).checkoutEndpoint || '').trim().replace(/\/+$/, '');
      var fin = function (j) {
        if (!j || !j.ok) { btn.disabled = false; btn.textContent = 'Participar'; err.textContent = 'No se ha podido registrar. Inténtalo de nuevo.'; return; }
        guardar({ suscrito: Date.now() });
        try { localStorage.setItem('savia_sorteo', String(Date.now())); } catch (er) {}
        if (!j.yaSuscrito) {
          if (typeof aplicarCodigoTexto === 'function') aplicarCodigoTexto(CODIGO);
          else try { localStorage.setItem('savia_codigo', JSON.stringify({ code: CODIGO, pct: 10, amountOff: 0 })); } catch (er) {}
        }
        var n = j.participaciones || 1;
        d.querySelector('.rg-n').textContent = n;
        d.querySelector('.rg-nt').textContent = n === 1 ? 'participación en el sorteo' : 'participaciones en el sorteo';
        d.querySelector('.rg-caja').classList.add('rg-hecho');
      };
      fetch(ep + '/sorteo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, acepta: true, canal: 'Web ' + origen() }) })
        .then(function (r) { return r.json(); }).then(fin).catch(function () { fin(null); });
      return false;
    };
    var fn = d.querySelector('.rg-form:not(.rg-form-sorteo)');
    if (fn) fn.onsubmit = function (e) {
      e.preventDefault();
      var email = (this.email.value || '').trim(); if (!email) return false;
      var ep = ((window.SAVIA_CONFIG || {}).checkoutEndpoint || '').trim().replace(/\/+$/, '');
      if (ep) fetch(ep + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, origen: 'Ventana · ' + origen() }) }).catch(function () {});
      guardar({ suscrito: Date.now() });
      if (typeof aplicarCodigoTexto === 'function') aplicarCodigoTexto(CODIGO);
      else try { localStorage.setItem('savia_codigo', JSON.stringify({ code: CODIGO, pct: 10, amountOff: 0 })); } catch (er) {}
      d.querySelector('.rg-caja').classList.add('rg-hecho');
      return false;
    };
  }

  var q = new URLSearchParams(location.search);
  // Origen de la visita (primer toque de la sesión): utm_source o web de procedencia.
  function calcOrigen() {
    var u = (q.get('utm_source') || '').toLowerCase();
    if (!u && q.has('regalo')) u = 'anuncio';
    if (!u) { try { var h = new URL(document.referrer).hostname; if (h && h.indexOf('saviadealma') < 0) u = h.replace(/^www\./, ''); } catch (e) {} }
    if (/tiktok/.test(u)) u = 'TikTok'; else if (/instagram|^ig$/.test(u)) u = 'Instagram'; else if (/facebook|^fb$/.test(u)) u = 'Facebook'; else if (/google/.test(u)) u = 'Google';
    return u || 'directo';
  }
  try { if (!sessionStorage.getItem('savia_origen')) sessionStorage.setItem('savia_origen', calcOrigen()); } catch (e) {}
  function origen() { try { return sessionStorage.getItem('savia_origen') || calcOrigen(); } catch (e) { return calcOrigen(); } }
  window.saviaOrigen = origen;
  var desdeAnuncio = q.has('regalo') || /tiktok|instagram|facebook|meta|ig|fb/i.test(q.get('utm_source') || '') || q.has('fbclid') || (function () { try { return /(tiktok|instagram|facebook)\./i.test(new URL(document.referrer).hostname); } catch (e) { return false; } })();
  /* No interrumpir. La ventana salta a los 5 s pase lo que pase, y si para
     entonces el cliente tiene abierto el carrito o una ficha se le planta
     encima: ocupa la pantalla entera con z-index 9999, muy por encima del
     carrito (131) y de la ficha (4000). Justo encima del boton de pagar.
     Ahora espera a que no haya nada abierto; cuando cierra, sale. */
  function hayAlgoAbierto() {
    // Portada: no tapar la intro del logo; esperar a que termine y dejar ver el inicio unos segundos.
    if (document.getElementById('loader') && !(window.saviaIntroFin && Date.now() - window.saviaIntroFin > 6000)) return true;
    // Tampoco encima del aviso de cookies: primero que lo conteste (máximo 30 s de espera).
    if (document.getElementById('sv-cookies') && performance.now() < 30000) return true;
    return !!document.querySelector('#panel-carrito.abierto, #panel-ficha.abierto, #pm.on, .rg-fondo');
  }
  function intentar() {
    if (noMostrar || /admin\.html/.test(location.pathname)) return;
    if (hayAlgoAbierto()) { setTimeout(intentar, 1500); return; }
    crear();
  }
  function iniciar() {
    // Quien ya cerró la ventana (y no se apuntó) ve la cinta desde el principio.
    if (noMostrar) { setTimeout(ponerCinta, 1200); return; }
    if (/admin\.html/.test(location.pathname)) return;
    // Quien llega de un anuncio primero tiene que ver los productos: el aviso espera
    // a que baje por la página o a los 20 s, lo que antes ocurra.
    if (desdeAnuncio) {
      var lanzado = false, lanzar = function () { if (lanzado) return; lanzado = true; window.removeEventListener('scroll', alBajar); intentar(); };
      var alBajar = function () { if (window.scrollY > window.innerHeight * 1.2) lanzar(); };
      window.addEventListener('scroll', alBajar, { passive: true });
      setTimeout(lanzar, 20000);
    } else {
      // Sin anuncio: tampoco nada más entrar. Al bajar un poco, al ir a salir (ordenador) o a los 25 s.
      var hecho = false, ir = function () { if (hecho) return; hecho = true; window.removeEventListener('scroll', baja); document.removeEventListener('mouseout', sale); intentar(); };
      var baja = function () { if (window.scrollY > window.innerHeight * 1.2) ir(); };
      var sale = function (e) { if (!e.relatedTarget && e.clientY <= 0) ir(); };
      window.addEventListener('scroll', baja, { passive: true });
      document.addEventListener('mouseout', sale);
      setTimeout(ir, 25000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.abrirRegalo = crear;
  // Franja superior durante el acceso anticipado: aviso del Black Friday para suscriptores.
  function franjaBF() {
    if (!enAcceso()) return;
    if (typeof accesoGuardado === 'function' && accesoGuardado()) return; // ya tiene su acceso
    var b = document.querySelector('.banner-promo'); if (!b || b.querySelector('.bp-bf')) return;
    var l = document.createElement('a'); l.className = 'bp-bf'; l.href = '/black-friday/';
    l.style.cssText = 'display:block;margin-top:4px;color:#F2D59B;font-weight:700;text-decoration:underline;text-underline-offset:3px';
    l.textContent = '🖤 BLACK FRIDAY YA ABIERTO PARA SUSCRIPTORES · APÚNTATE';
    l.onclick = function (e) { if (!(estado() || {}).suscrito) { e.preventDefault(); crear(); } };
    b.appendChild(l);
  }
  // Durante el acceso anticipado no hay 10 % ni regalo de bienvenida: la web habla del Black Friday.
  function webAcceso() {
    if (!enAcceso()) return;
    franjaBF();
    document.querySelectorAll('.btn-regalo').forEach(function (bt) {
      var l = bt.querySelector('.br-largo'), c = bt.querySelector('.br-corto');
      if (l) l.textContent = 'Tu acceso al Black Friday'; if (c) c.textContent = 'Black Friday';
      bt.firstChild && bt.firstChild.nodeType === 3 && (bt.firstChild.textContent = ' 🖤 ');
      bt.setAttribute('aria-label', 'Apúntate y recibe tu acceso anticipado al Black Friday');
    });
    document.querySelectorAll('.benefit').forEach(function (bn) {
      if (/newsletter/i.test(bn.textContent) && /10/.test(bn.textContent))
        bn.innerHTML = '<span class="ck">✓</span><span>Suscríbete a la <b>newsletter</b> y entra ya en el <b>Black Friday</b>: <span class="env-pill">hasta −40 %</span>, 10 días antes que nadie. <a class="apuntarme" href="#newsletter">Quiero mi acceso</a></span>';
    });
    var nl = document.getElementById('newsletter');
    if (nl) {
      var h = nl.querySelector('h2'); if (h) h.textContent = 'Tu acceso anticipado al Black Friday';
      var p = nl.querySelector('p'); if (p) p.innerHTML = 'Apúntate a nuestra newsletter y te enviamos <strong>al momento</strong> tu acceso: <strong>−20 % en toda la tienda + 4×3</strong> (hasta −40 %), 10 días antes que nadie.';
      var bt2 = nl.querySelector('button[type=submit]'); if (bt2) bt2.textContent = 'Quiero mi acceso';
      var ok = document.getElementById('newsletter-ok'); if (ok) ok.innerHTML = '🖤 ¡Gracias! Revisa tu correo: te hemos enviado tu <strong>acceso al Black Friday</strong>.';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', webAcceso); else webAcceso();
})();
