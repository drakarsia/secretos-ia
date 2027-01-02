// Contador anónimo del recorrido de la página de venta: cuántas visitas llegan a cada punto y desde qué anuncio.
// Solo suma números en la memoria (Upstash). No guarda IP, navegador, cookies ni nada de la persona, ni escribe en su móvil.
// Los totales se leen en app.drakarsia.com/api/pago?accion=embudo (con clave).
const PASOS = ['visita', 'indice', 'precio', 'caja', 'pagar', 'vuelve', 'fio', 'que', 'fallo', 'luego', 'gratis', 'video', 'descargar', 'fuera', 'capitulo', 'play', 'enlace', 'dentro', 'empieza', 'mitad', 'resultado', 'res_guia', 'res_estudio', 'res_movil'];
const ORIGENES = ['equipo_video', 'equipo_imagen', 'equipo_ig', 'despacho_video', 'despacho_imagen', 'despacho_papeles', 'despacho_muestra', 'despacho_correo', 'la_promesa', 'test', 'test_anuncio', 'test_guia', 'test_estudio', 'frase_video', 'chatgpt_video', 'estudio_canal', 'eeuu_celular', 'eeuu_estudio', 'portada', 'estudio_dm', 'estudio_yt', 'estudio_anuncio', 'gracias', 'la_rueda', 'dos_vecinos', 'el_movil', 'sin_misterios', 'recordatorio', 'carrusel', 'regalo', 'correo', 'enlace'];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const paso = String(req.query.p || '');
  const o = String(req.query.o || '');
  if (!PASOS.includes(paso)) return res.status(400).end();
  if (/bot|crawl|spider|facebookexternalhit|headless|preview/i.test(String(req.headers['user-agent'] || ''))) return res.status(204).end();
  const origen = ORIGENES.includes(o) ? o : 'otros';
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  try {
    await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(['HINCRBY', (['estudio', 'despacho', 'equipo'].includes(req.query.m) ? req.query.m : 'guia') + ':pasos:' + dia, origen + ':' + paso, 1]) });
  } catch (e) { console.error('pasos', e.message); }
  return res.status(204).end();
}
