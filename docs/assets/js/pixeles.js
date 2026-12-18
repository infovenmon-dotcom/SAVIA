/* ===========================================================================
   SAVIA DE ALMA — Píxeles de publicidad (Meta y TikTok) con consentimiento
   ---------------------------------------------------------------------------
   - Solo se cargan si hay un ID en config.js (metaPixelId / tiktokPixelId)
     y si el visitante ACEPTA las cookies de publicidad (RGPD / LSSI).
   - Eventos que se envían (además de la visita):
       ficha de producto      → ViewContent
       añadir al carrito      → AddToCart
       pulsar "Finalizar"     → InitiateCheckout
       compra hecha           → Purchase (con importe)
       alta en la newsletter  → Lead / CompleteRegistration
   - Microsoft Clarity (clarityId): mapas de calor y grabaciones anónimas, también
     solo con consentimiento.
   - Si el visitante rechaza, no se carga nada y la tienda funciona igual.
   =========================================================================== */
(function () {
  'use strict';
  var CFG = window.SAVIA_CONFIG || {};
  var META = String(CFG.metaPixelId || '').trim();
  var TT = String(CFG.tiktokPixelId || '').trim();
  var CLARITY = String(CFG.clarityId || '').trim(); // mapas de calor y grabaciones anónimas
  var GADS = String(CFG.googleAdsId || '').trim();          // AW-XXXXXXXXXX
  var GADS_COMPRA = String(CFG.googleAdsCompraLabel || '').trim(); // etiqueta de la conversión "Compra"
  if (!META && !TT && !CLARITY && !GADS) return;  // sin IDs: no hacemos nada

  var CLAVE = 'savia_cookies';                    // 'si' | 'no'
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* sin almacenamiento */ } }

  var activo = false, cola = [];

  function cargarMeta() {
    if (!META || window.fbq) return;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META);
    window.fbq('track', 'PageView');
  }

  function cargarTikTok() {
    if (!TT || window.ttq) return;
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
      ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
      ttq.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (id) { var e = ttq._i[id] || []; for (var n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
      ttq.load = function (e, n) {
        var r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        var s = d.createElement('script'); s.type = 'text/javascript'; s.async = !0; s.src = r + '?sdkid=' + e + '&lib=' + t;
        var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(s, a);
      };
      ttq.load(TT); ttq.page();
    }(window, document, 'ttq');
  }

  /* Google Ads (gtag): solo con consentimiento, igual que Meta. Mide la compra
     como conversión para saber qué anuncios de Shopping venden de verdad. */
  function cargarGoogleAds() {
    if (!GADS || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GADS);
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', GADS);
  }

  /* API de conversiones (servidor): SOLO si el visitante aceptó las cookies.
     Al ir a pagar se crea un id de evento que comparten el píxel del navegador y
     el servidor, así Meta cuenta la compra una sola vez. */
  function nuevoEid() {
    var id = 'sv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { sessionStorage.setItem('savia_pix_eid', id); } catch (e) { /* nada */ }
    return id;
  }
  function galleta(n) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  window.savia_pixDatos = function () {
    if (!META || leer() !== 'si') return null;
    var eid = ''; try { eid = sessionStorage.getItem('savia_pix_eid') || ''; } catch (e) { eid = ''; }
    if (!eid) eid = nuevoEid();
    return { eid: eid, fbp: galleta('_fbp').slice(0, 120), fbc: galleta('_fbc').slice(0, 200) };
  };

  /* Envía un evento a los píxeles (o lo guarda hasta que haya consentimiento). */
  function enviar(nombre, datos) {
    if (!activo) { cola.push([nombre, datos]); if (cola.length > 20) cola.shift(); return; }
    datos = datos || {};
    try {
      if (window.fbq) {
        var mapaMeta = { ver: 'ViewContent', carrito: 'AddToCart', pago: 'InitiateCheckout', compra: 'Purchase', alta: 'Lead' };
        if (mapaMeta[nombre]) {
          var eidM = datos._eid; var dM = {}; for (var k in datos) if (k !== '_eid') dM[k] = datos[k];
          if (eidM) window.fbq('track', mapaMeta[nombre], dM, { eventID: eidM });
          else window.fbq('track', mapaMeta[nombre], dM);
        }
        if (nombre === 'alta') window.fbq('track', 'CompleteRegistration', datos);
      }
      if (window.ttq) {
        var mapaTT = { ver: 'ViewContent', carrito: 'AddToCart', pago: 'InitiateCheckout', compra: 'CompletePayment', alta: 'SubmitForm' };
        if (mapaTT[nombre]) window.ttq.track(mapaTT[nombre], datos);
        if (nombre === 'alta') window.ttq.track('CompleteRegistration', datos);
      }
      if (window.gtag && GADS) {
        if (nombre === 'compra' && GADS_COMPRA) window.gtag('event', 'conversion', { send_to: GADS + '/' + GADS_COMPRA, value: datos.value || 0, currency: 'EUR' });
        else if (nombre === 'carrito') window.gtag('event', 'add_to_cart', { value: datos.value || 0, currency: 'EUR' });
        else if (nombre === 'pago') window.gtag('event', 'begin_checkout', { value: datos.value || 0, currency: 'EUR' });
      }
    } catch (e) { /* los píxeles nunca deben romper la tienda */ }
  }

  /* Microsoft Clarity: mapas de calor y grabaciones anónimas de la navegación.
     Igual que los píxeles, solo con consentimiento. */
  function cargarClarity() {
    if (!CLARITY || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY);
    try { window.clarity('consent'); } catch (e) { /* */ }
  }

  function activar() {
    if (activo) return;
    activo = true;
    cargarMeta(); cargarTikTok(); cargarClarity(); cargarGoogleAds();
    var c = cola; cola = [];
    c.forEach(function (x) { enviar(x[0], x[1]); });
  }

  /* Importe del carrito en este momento (para el valor de la compra). */
  function totalCarrito() {
    try { return window.Carrito ? Math.round(Carrito.calcular().total * 100) / 100 : 0; } catch (e) { return 0; }
  }

  /* Enganchamos los eventos que ya mide la tienda (saviaEvento, en cart.js). */
  function engancharEventos() {
    var original = window.saviaEvento;
    if (typeof original !== 'function' || original._pix) return;
    var envuelto = function (e, extra) {
      try {
        if (e === 'carrito_anadir') enviar('carrito', { currency: 'EUR', value: totalCarrito() });
        else if (e === 'pago_iniciar') {
          var t = totalCarrito();
          try { sessionStorage.setItem('savia_pix_total', String(t)); } catch (x) { /* nada */ }
          nuevoEid();
          enviar('pago', { currency: 'EUR', value: t });
        } else if (e === 'pago_ok') {
          var v = 0; try { v = parseFloat(sessionStorage.getItem('savia_pix_total') || '0') || 0; sessionStorage.removeItem('savia_pix_total'); } catch (x) { v = 0; }
          var eid = ''; try { eid = sessionStorage.getItem('savia_pix_eid') || ''; sessionStorage.removeItem('savia_pix_eid'); } catch (x) { eid = ''; }
          enviar('compra', { currency: 'EUR', value: v, _eid: eid });
        }
      } catch (err) { /* nada */ }
      return original.apply(this, arguments);
    };
    envuelto._pix = true;
    window.saviaEvento = envuelto;
    try { saviaEvento = envuelto; } catch (e) { /* ámbito global */ }
  }

  /* Altas en la newsletter: cualquier envío a /subscribe que responda bien. */
  function engancharAltas() {
    if (!window.fetch || window.fetch._pix) return;
    var f = window.fetch;
    var envuelto = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var p = f.apply(this, arguments);
      if (/\/subscribe(\?|$)/.test(url) && init && String(init.method || '').toUpperCase() === 'POST') {
        p.then(function (r) { if (r && r.ok) enviar('alta', {}); }).catch(function () {});
      }
      return p;
    };
    envuelto._pix = true;
    window.fetch = envuelto;
  }

  /* Ficha de producto → ViewContent con su precio. */
  function verFicha() {
    var el = document.getElementById('ficha-precio');
    if (!el || !el.dataset.handle) return;
    var v = 0;
    try {
      var p = (window.SAVIA_DATA && SAVIA_DATA.products || []).find(function (x) { return x.handle === el.dataset.handle; });
      if (p && typeof precioDe === 'function') v = precioDe(p);
    } catch (e) { v = 0; }
    enviar('ver', { content_type: 'product', content_ids: [el.dataset.handle], currency: 'EUR', value: v });
  }

  /* ---------- Aviso de cookies ---------- */
  function aviso() {
    if (document.getElementById('sv-cookies')) return;
    var d = document.createElement('div');
    d.id = 'sv-cookies';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Aviso de cookies');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9998;max-width:560px;margin:0 auto;background:#fffdf8;color:#2b2b2b;border:1px solid #e7ded2;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:14px 16px;font:14px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif';
    // En el móvil, versión compacta: que no tape el precio ni el botón de compra.
    if (window.innerWidth < 600) {
      d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9998;background:#fffdf8;color:#2b2b2b;border:1px solid #e7ded2;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.16);padding:9px 10px;font:12.5px/1.35 -apple-system,Segoe UI,Roboto,Arial,sans-serif;display:flex;align-items:center;gap:8px';
      d.innerHTML =
        '<p style="margin:0;flex:1">🍪 Cookies para medir anuncios y mejorar la web. <a href="/privacidad.html" style="color:#1D6B50">Más info</a></p>' +
        '<button type="button" data-c="no" style="padding:7px 10px;border-radius:999px;border:1px solid #1D6B50;background:#fff;color:#1D6B50;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap">No</button>' +
        '<button type="button" data-c="si" style="padding:7px 12px;border-radius:999px;border:0;background:#1D6B50;color:#fff;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap">Vale</button>';
    } else d.innerHTML =
      '<p style="margin:0 0 10px">🍪 <strong>¿Una galletita?</strong> Las usamos para saber qué anuncios te han traído hasta aquí y para mejorar la web. Tú decides: la tienda funciona igual. <a href="/privacidad.html" style="color:#1D6B50">Más info</a></p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' +
      '<button type="button" data-c="no" style="padding:9px 16px;border-radius:999px;border:1px solid #1D6B50;background:#fff;color:#1D6B50;font-weight:700;cursor:pointer">No, gracias</button>' +
      '<button type="button" data-c="si" style="padding:9px 16px;border-radius:999px;border:0;background:#1D6B50;color:#fff;font-weight:700;cursor:pointer">Vale 🍪</button>' +
      '</div>';
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-c]'); if (!b) return;
      guardar(b.dataset.c); d.remove();
      if (b.dataset.c === 'si') activar(); else cola = [];
    });
    document.body.appendChild(d);
  }

  /* Para poder cambiar de opinión desde un enlace: <a href="#" onclick="saviaCookies()">Cookies</a> */
  window.saviaCookies = function () { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } aviso(); };

  function iniciar() {
    engancharEventos();
    engancharAltas();
    verFicha();
    var dec = leer();
    if (dec === 'si') activar();
    else if (dec !== 'no') aviso();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
