/* "¿Quieres que te avisemos?" para productos Próximamente.
   Pinta un formulario de email en cada [data-avisame="<handle>"] y lo manda
   al worker (/avisame). No da de alta en la newsletter. */
(function () {
  var css = '.avisame{margin:14px 0 6px;padding:16px;border:1px solid #e6dcc6;border-radius:12px;background:#faf6ee;text-align:left}' +
    '.avisame-tit{margin:0 0 4px;font-weight:700;font-size:1.02rem;color:#3d4a2c}' +
    '.avisame-txt{margin:0 0 10px;font-size:.9rem;color:#5f5a4e;line-height:1.4}' +
    '.avisame-fila{display:flex;gap:8px;flex-wrap:wrap}' +
    '.avisame-fila input{flex:1 1 180px;min-width:0;padding:11px 12px;border:1px solid #d6cbb3;border-radius:8px;font:inherit;font-size:16px;background:#fff}' +
    '.avisame-fila button{flex:0 0 auto;padding:11px 18px;border:0;border-radius:8px;background:#6b7a4f;color:#fff;font:inherit;font-weight:600;cursor:pointer}' +
    '.avisame-fila button[disabled]{opacity:.6;cursor:default}' +
    '.avisame-legal{margin:8px 0 0;font-size:.75rem;color:#8a8475}.avisame-legal a{color:inherit}' +
    '.avisame-ok{margin:0;font-weight:600;color:#3d4a2c}.avisame-err{margin:6px 0 0;font-size:.85rem;color:#a33}' +
    '.avisame.compacto{padding:10px;margin:8px 0 0}.avisame.compacto .avisame-txt,.avisame.compacto .avisame-legal{display:none}' +
    '.avisame.compacto .avisame-tit{font-size:.9rem}.avisame.compacto .avisame-fila input{padding:8px 10px}.avisame.compacto .avisame-fila button{padding:8px 12px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function endpoint() {
    var c = window.SAVIA_CONFIG || {};
    return String(c.checkoutEndpoint || 'https://savia-pago.info-venmon.workers.dev').replace(/\/+$/, '') + '/avisame';
  }
  function yaApuntado(h) { try { return localStorage.getItem('savia-aviso-' + h) === '1'; } catch (e) { return false; } }
  function marcar(h) { try { localStorage.setItem('savia-aviso-' + h, '1'); } catch (e) { /* */ } }
  var OK = '✓ ¡Hecho! Te escribiremos en cuanto salga.';

  function html(h, compacto) {
    if (yaApuntado(h)) return '<div class="avisame' + (compacto ? ' compacto' : '') + '"><p class="avisame-ok">' + OK + '</p></div>';
    return '<form class="avisame' + (compacto ? ' compacto' : '') + '" data-h="' + h + '" novalidate>' +
      '<p class="avisame-tit">¿Quieres que te avisemos?</p>' +
      '<p class="avisame-txt">Déjanos tu email y te escribimos el día que salga. Solo para este aviso.</p>' +
      '<div class="avisame-fila"><input type="email" name="email" required autocomplete="email" placeholder="tu@email.com" aria-label="Tu email">' +
      '<input type="text" name="web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '<button type="submit">Avísame</button></div>' +
      '<p class="avisame-legal">Al apuntarte aceptas la <a href="/privacidad.html" target="_blank">política de privacidad</a>.</p>' +
      '<p class="avisame-err" hidden></p></form>';
  }

  function enviar(f) {
    var h = f.getAttribute('data-h');
    var email = (f.email.value || '').trim();
    var err = f.querySelector('.avisame-err');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Revisa el email, parece que falta algo.'; err.hidden = false; f.email.focus(); return; }
    var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…'; err.hidden = true;
    fetch(endpoint(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email, handle: h, web: f.web.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return r.ok && j.ok; }); })
      .then(function (ok) {
        if (!ok) throw new Error('x');
        marcar(h);
        f.outerHTML = '<div class="avisame' + (f.classList.contains('compacto') ? ' compacto' : '') + '"><p class="avisame-ok">' + OK + '</p></div>';
        try { if (window.fbq) fbq('track', 'Lead', { content_name: h }); } catch (e) { /* */ }
      })
      .catch(function () { b.disabled = false; b.textContent = 'Avísame'; err.textContent = 'No se ha podido guardar. Inténtalo de nuevo en un momento.'; err.hidden = false; });
  }

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.classList && f.classList.contains('avisame')) { e.preventDefault(); enviar(f); }
  });
  /* En tarjetas que son enlaces, que pulsar dentro del formulario no navegue. */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('form.avisame') && e.target.closest('a,[data-open]')) e.stopPropagation();
  }, true);

  function pintar(root) {
    (root || document).querySelectorAll('[data-avisame]:not([data-avisame-ok])').forEach(function (el) {
      el.setAttribute('data-avisame-ok', '1');
      el.innerHTML = html(el.getAttribute('data-avisame'), el.hasAttribute('data-compacto'));
    });
  }
  function inicio() {
    pintar();
    if (location.hash === '#avisar') {
      var el = document.getElementById('avisar');
      if (el) { el.scrollIntoView({ block: 'center' }); var i = el.querySelector('input[type=email]'); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 300); }
    }
  }
  window.SaviaAvisame = { html: html, pintar: pintar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio);
  else inicio();
})();
