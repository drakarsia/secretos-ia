/* Pago dentro de la página (30-dic-2026). Si la app no tiene la clave pública de Stripe, o algo falla, el botón abre la página de Stripe de siempre: nunca se queda muerto. */
(function () {
  var rs = document.getElementById('resumen'), a = rs && rs.querySelector('a[data-pagar]'); if (!a || !rs.showModal || !window.fetch) return;
  var clave = '', d = null, actual = null, est = /accion=estudio/.test(a.href), desp= /accion=despacho/.test(a.href), equi = /accion=equipo/.test(a.href), o = (location.search.match(/utm_content=(\w+)/) || [])[1] || '';
  function pide(q) { return fetch(a.href + '&dentro=' + q).then(function (r) { return r.json(); }); }
  function paso(p) { try { navigator.sendBeacon('/api/pasos?p=' + p + '&o=' + encodeURIComponent(o) + (est ? '&m=estudio' : desp ? '&m=despacho' : equi ? '&m=equipo' : '')); } catch (x) {} }
  function guion() { return window.Stripe ? Promise.resolve() : new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = 'https://js.stripe.com/v3/'; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }
  var visto = false;
  document.addEventListener('click', function (e) { /* al abrir el resumen se pregunta si está activo y se va cargando Stripe */
    if (visto || !(e.target.closest && e.target.closest('a[href*="/api/pago?accion="]'))) return; visto = true;
    pide('estado').then(function (j) { if (j.clave) { clave = j.clave; guion().catch(function () { clave = ''; }); } }).catch(function () {});
  }, true);
  function caja() {
    d = document.createElement('dialog'); d.id = 'pagodentro'; d.setAttribute('aria-label', 'Pago seguro');
    d.style.cssText = 'border:0;padding:0;background:#fff;color:#111;width:min(520px,calc(100% - 16px));max-height:calc(100dvh - 16px);margin:auto;border-radius:18px;overflow:auto;overscroll-behavior:contain';
    d.innerHTML = '<div style="position:sticky;top:0;z-index:2;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:10px 10px 10px 18px;border-bottom:1px solid #e6e6e6;font:700 16px/1.3 system-ui,sans-serif"><span>🔒 Pago seguro con Stripe</span><button type="button" aria-label="Cerrar" style="border:0;background:#f1f1f1;color:#111;width:44px;height:44px;border-radius:50%;font-size:24px;line-height:1;cursor:pointer">×</button></div><p data-c style="padding:40px 18px;margin:0;text-align:center;font:600 17px/1.4 system-ui,sans-serif">Abriendo el pago…</p><div data-s></div>';
    document.body.appendChild(d);
    d.querySelector('button').addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { if (actual) { try { actual.destroy(); } catch (x) {} actual = null; } });
  }
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('dialog a[data-pagar]'); if (!b || !clave || !window.Stripe) return;
    e.preventDefault(); if (!d) caja(); if (d.open) return;
    var c = d.querySelector('[data-c]'), s = d.querySelector('[data-s]'), fin = false; c.hidden = false; s.innerHTML = ''; d.showModal(); paso('dentro');
    function fuera() { if (fin || !d.open) return; fin = true; location.href = b.href; }
    var t = setTimeout(fuera, 12000);
    pide('1').then(function (j) {
      if (!j.secreto) throw 0; var st = window.Stripe(j.clave), f = st.createEmbeddedCheckoutPage || st.initEmbeddedCheckout;
      return f.call(st, { fetchClientSecret: function () { return Promise.resolve(j.secreto); } });
    }).then(function (k) { if (fin) return; clearTimeout(t); fin = true; if (!d.open) { k.destroy(); return; } actual = k; k.mount(s); c.hidden = true; try { sessionStorage.removeItem('pagando'); } catch (x) {} }).catch(function () { clearTimeout(t); fuera(); });
  }, true);
})();
