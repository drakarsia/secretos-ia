// Secretos IA · lista de espera «Avísame».
// Guarda el correo en la memoria (Upstash, la misma de Drakarsia), avisa a hola@drakarsia.com
// y manda a la persona un correo de confirmación desde hola@secretosia.com (con enlace de baja).
// Variables en Vercel: KV_REST_API_URL y KV_REST_API_TOKEN (Upstash conectado), RESEND_API_KEY,
// ADMIN_CLAVE (ver la lista y firmar los enlaces de baja). Opcional: AVISOS_A (por defecto hola@drakarsia.com).

import crypto from 'node:crypto';

const LISTA = 'secretosia:lista';      // conjunto de correos
const DATOS = 'secretosia:altas';      // hash correo -> JSON con fecha y origen
const BAJAS = 'secretosia:bajas';      // conjunto de correos que se han dado de baja
const WEB = 'https://secretosia.com';

async function kv(comando) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Falta la memoria (KV_REST_API_URL y KV_REST_API_TOKEN)');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(comando) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

function firma(email) {
  return crypto.createHmac('sha256', String(process.env.ADMIN_CLAVE || 'secretosia')).update(email).digest('hex').slice(0, 24);
}

async function enviar(datos) {
  if (!process.env.RESEND_API_KEY) return;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }).catch((e) => { console.error('resend', e); return null; });
  if (r && !r.ok) console.error('resend', r.status, await r.text().catch(() => ''));
}

function avisarInterno(email, origen, total) {
  return enviar({
    from: 'Secretos IA <avisos@drakarsia.com>',
    to: [process.env.AVISOS_A || 'hola@drakarsia.com'],
    subject: `Secretos IA · nuevo en la lista (${total}): ${email}`,
    text: `Se ha apuntado a la lista de espera de secretosia.com:\n\nCorreo: ${email}\nOrigen: ${origen}\nTotal en la lista: ${total}\n\nNo hay que hacer nada: ya le ha llegado su correo de confirmación y se le avisará cuando se abra la venta.`,
  });
}

function confirmar(email) {
  const baja = `${WEB}/api/avisame?baja=${encodeURIComponent(email)}&f=${firma(email)}`;
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#07060a;font-family:Segoe UI,Arial,sans-serif;color:#e7e5e4">
<div style="max-width:560px;margin:0 auto;padding:36px 24px">
  <div style="letter-spacing:.28em;font-size:12px;font-weight:800;color:#fbbf24">SECRETOS IA</div>
  <h1 style="font-size:30px;line-height:1.15;margin:22px 0 14px;color:#ffffff">Estás dentro. 🔒</h1>
  <p style="font-size:17px;line-height:1.6;margin:0 0 16px">Ya estás en la lista de <b style="color:#fbbf24">El secreto de la IA para ser rentable</b>.</p>
  <p style="font-size:17px;line-height:1.6;margin:0 0 16px">En enero lo revelamos, y tú vas a ser de los primeros en abrirlo: el método completo, paso a paso, para montar tu propio negocio con inteligencia artificial en un solo día, desde casa.</p>
  <div style="border:1px solid rgba(251,191,36,.5);border-radius:16px;padding:18px 20px;margin:22px 0;background:rgba(251,191,36,.07)">
    <div style="font-size:15px;color:#a8a29e">Precio de lanzamiento</div>
    <div style="font-size:40px;font-weight:900;color:#fbbf24;line-height:1.1">19,90 €</div>
    <div style="font-size:15px;color:#d6d3d1">Menos que una cena. Te avisaremos en cuanto se abra.</div>
  </div>
  <p style="font-size:17px;line-height:1.6;margin:0 0 16px">Mientras tanto, una pista: casi todo el mundo usa la IA para jugar. Unos pocos la usan para cobrar cada mes. En enero sabrás cómo.</p>
  <p style="font-size:17px;line-height:1.6;margin:0 0 28px">Nos vemos dentro.<br><b>El equipo de Secretos IA</b></p>
  <p style="font-size:12px;line-height:1.5;color:#78716c;border-top:1px solid #292524;padding-top:16px;margin:0">Recibes este correo porque te has apuntado en <a href="${WEB}" style="color:#a8a29e">secretosia.com</a>. Si no quieres recibir más avisos, <a href="${baja}" style="color:#a8a29e">date de baja aquí</a>.</p>
</div></body></html>`;
  const text = `Estás dentro.\n\nYa estás en la lista de «El secreto de la IA para ser rentable». En enero lo revelamos y tú vas a ser de los primeros en abrirlo: el método completo, paso a paso, para montar tu propio negocio con inteligencia artificial en un solo día, desde casa.\n\nPrecio de lanzamiento: 19,90 €. Te avisaremos en cuanto se abra.\n\nNos vemos dentro.\nEl equipo de Secretos IA\n\nPara darte de baja: ${baja}`;
  return enviar({
    from: 'Secretos IA <hola@secretosia.com>',
    to: [email],
    subject: 'Estás dentro: el secreto se revela en enero 🔒',
    html, text,
    headers: { 'List-Unsubscribe': `<${baja}>` },
  });
}

function pagina(res, titulo, texto) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo} · Secretos IA</title></head>
<body style="margin:0;background:#07060a;color:#e7e5e4;font-family:Segoe UI,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px">
<div><div style="letter-spacing:.28em;font-size:12px;font-weight:800;color:#fbbf24">SECRETOS IA</div><h1 style="font-size:28px;margin:18px 0 10px">${titulo}</h1><p style="color:#a8a29e;font-size:17px">${texto}</p><p><a href="${WEB}" style="color:#fbbf24">Volver a secretosia.com</a></p></div></body></html>`);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  // Baja desde el enlace del correo
  if (req.method === 'GET' && req.query.baja) {
    const email = String(req.query.baja).trim().toLowerCase();
    if (String(req.query.f || '') !== firma(email)) return pagina(res, 'Enlace no válido', 'Este enlace de baja no es correcto.');
    await kv(['SREM', LISTA, email]);
    await kv(['SADD', BAJAS, email]);
    return pagina(res, 'Te has dado de baja', 'No te enviaremos más avisos de Secretos IA.');
  }

  // Lista para David
  if (req.method === 'GET' && req.query.clave && req.query.clave === process.env.ADMIN_CLAVE) {
    const correos = (await kv(['SMEMBERS', LISTA])) || [];
    const bajas = (await kv(['SCARD', BAJAS])) || 0;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).send(`Total en la lista: ${correos.length} (bajas: ${bajas})\n\n` + correos.sort().join('\n'));
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  try {
    const cuerpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const email = String(cuerpo.email || '').trim().toLowerCase().slice(0, 200);
    const origen = String(cuerpo.origen || 'directo').slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Correo no válido' });
    const nuevo = await kv(['SADD', LISTA, email]);
    if (nuevo) {
      await kv(['SREM', BAJAS, email]);
      await kv(['HSET', DATOS, email, JSON.stringify({ fecha: new Date().toISOString(), origen })]);
      const total = await kv(['SCARD', LISTA]);
      await Promise.all([confirmar(email), avisarInterno(email, origen, total)]);
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('avisame', e);
    return res.status(500).json({ error: 'No se ha podido guardar' });
  }
}