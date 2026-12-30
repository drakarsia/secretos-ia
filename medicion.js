/* Secretos IA · aviso de cookies + píxel de Meta «Secretos IA web».
   El píxel SOLO se carga si el visitante acepta. window.medir('Evento', datos, idEvento) no hace nada si no ha aceptado. */
(function () {
  var PIXEL = '4130650253911293', CLAVE = 'secretosia-cookies';
  var pendientes = [], cargado = false;
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  function enviar(a) { window.fbq('track', a[0], a[1] || {}, a[2] ? { eventID: a[2] } : undefined); }
  function cargar() {
    if (cargado) return; cargado = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL); window.fbq('track', 'PageView');
    pendientes.forEach(enviar); pendientes = [];
  }
  // Los eventos de antes de elegir se guardan en la página y solo se mandan si acepta
  window.medir = function (evento, datos, id) { var a = [evento, datos, id]; if (cargado) enviar(a); else if (leer() !== 'no') pendientes.push(a); };
  function aviso() {
    if (document.getElementById('ck')) return;
    var d = document.createElement('div'); d.id = 'ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99;max-width:560px;margin:0 auto;background:#1b0f33;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:10px 12px;color:#e7e5e4;font:13px/1.35 system-ui,Arial,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.6)';
    var b = 'flex:1;padding:10px;border-radius:9px;font:700 14px system-ui,Arial,sans-serif;cursor:pointer;border:1px solid #fbbf24;background:#fbbf24;color:#1c1003';
    d.innerHTML = '<p style="margin:0 0 8px">¿Nos dejas usar cookies de Meta para saber si nuestros anuncios funcionan? <a href="/privacidad.html#cookies" style="color:#fbbf24">Más info</a></p>'
      + '<div style="display:flex;gap:10px"><button type="button" id="ck-no" style="' + b + '">Rechazar</button><button type="button" id="ck-si" style="' + b + '">Aceptar</button></div>';
    document.body.appendChild(d);
    document.getElementById('ck-si').onclick = function () { guardar('si'); d.remove(); cargar(); };
    document.getElementById('ck-no').onclick = function () { var antes = cargado; guardar('no'); pendientes = []; d.remove(); if (antes) location.reload(); };
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-cookies]'); if (c) { e.preventDefault(); aviso(); }
    var a = e.target.closest && e.target.closest('a[href*="accion=guia"]');
    var e2 = e.target.closest && e.target.closest('a[href*="accion=estudio"]');
    if (e2) window.medir('InitiateCheckout', { value: 19.99, currency: 'EUR', content_name: 'Estudio de Vídeos con IA', content_ids: ['estudio'], content_type: 'product', num_items: 1 });
    if (a) window.medir('InitiateCheckout', { value: 9.99, currency: 'EUR', content_name: 'El Secreto de la IA', content_ids: ['guia'], content_type: 'product', num_items: 1 });
  });
  function iniciar() { var v = leer(); if (v === 'si') cargar(); else if (v !== 'no') alBajar(); }
  // En las páginas de venta el aviso sale al bajar o a los 10 s: en la primera pantalla tapaba el botón de comprar (nada de Meta se carga antes de aceptar)
  function alBajar() {
    if (!document.querySelector('.hero .cta, #ini')) return aviso();
    var h = false; function ya() { if (h) return; h = true; window.removeEventListener('scroll', mira); aviso(); }
    function mira() { if (window.scrollY > 260) ya(); }
    window.addEventListener('scroll', mira, { passive: true }); setTimeout(ya, 10000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
