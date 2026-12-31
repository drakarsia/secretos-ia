// Secretos IA · lista de espera «Avísame».
// Guarda el correo en la memoria (Upstash, la misma de Drakarsia), avisa a hola@drakarsia.com
// y manda a la persona un correo de confirmación desde hola@secretosia.com (con enlace de baja).
// Variables en Vercel: KV_REST_API_URL y KV_REST_API_TOKEN (Upstash conectado), RESEND_API_KEY,
// ADMIN_CLAVE (ver la lista y firmar los enlaces de baja). Opcional: AVISOS_A (por defecto hola@drakarsia.com).

import crypto from 'node:crypto';

export const LISTA = 'secretosia:lista';      // conjunto de correos
export const DATOS = 'secretosia:altas';      // hash correo -> JSON con fecha y origen
export const BAJAS = 'secretosia:bajas';      // conjunto de correos que se han dado de baja
export const WEB = 'https://secretosia.com';

export async function kv(comando) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Falta la memoria (KV_REST_API_URL y KV_REST_API_TOKEN)');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(comando) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

export function firma(email) {
  return crypto.createHmac('sha256', String(process.env.ADMIN_CLAVE || 'secretosia')).update(email).digest('hex').slice(0, 24);
}

export async function enviar(datos) {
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
    text: `Se ha apuntado en secretosia.com (${/^despacho/.test(origen) ? '3 habilidades para gestorías' : '13 secretos gratis'}):\n\nCorreo: ${email}\nOrigen: ${origen}\nTotal en la lista: ${total}\n\nNo hay que hacer nada: ya le ha llegado su correo con el enlace.`,
  });
}

function confirmar(email) {
  const baja = `${WEB}/api/avisame?baja=${encodeURIComponent(email)}&f=${firma(email)}`;
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#07060a;font-family:Segoe UI,Arial,sans-serif;color:#e7e5e4">
<div style="max-width:560px;margin:0 auto;padding:36px 24px">
  <div style="letter-spacing:.28em;font-size:12px;font-weight:800;color:#fbbf24">SECRETOS IA</div>
  <h1 style="font-size:30px;line-height:1.15;margin:22px 0 14px;color:#ffffff">Estás dentro. 🔒</h1>
  <p style="font-size:17px;line-height:1.6;margin:0 0 16px">Aquí tienes tus <b style="color:#fbbf24">13 secretos de la IA</b>, listos para copiar y pegar en ChatGPT, Claude o la IA que uses.</p>
  <p style="text-align:center;margin:26px 0"><a href="${WEB}/regalo" style="display:inline-block;background:#fbbf24;color:#1c1003;font-weight:900;font-size:18px;text-decoration:none;padding:16px 28px;border-radius:12px">🎁 Abrir mis 13 secretos</a></p>
  <p style="font-size:17px;line-height:1.6;margin:0 0 16px">Guarda este correo para tenerlos siempre a mano. Empieza por el número 10: en 2 minutos tu IA te conocerá y sus respuestas cambiarán por completo.</p>
  <p style="font-size:17px;line-height:1.6;margin:0 0 28px">Nos vemos dentro.<br><b>El equipo de Secretos IA</b></p>
  <p style="font-size:12px;line-height:1.5;color:#78716c;border-top:1px solid #292524;padding-top:16px;margin:0">Recibes este correo porque te has apuntado en <a href="${WEB}" style="color:#a8a29e">secretosia.com</a>. Si no quieres recibir más avisos, <a href="${baja}" style="color:#a8a29e">date de baja aquí</a>.</p>
</div></body></html>`;
  const text = `Estás dentro.\n\nAquí tienes tus 13 secretos de la IA, listos para copiar y pegar: ${WEB}/regalo\n\nGuarda este correo para tenerlos siempre a mano. Empieza por el número 10: en 2 minutos tu IA te conocerá.\n\nNos vemos dentro.\nEl equipo de Secretos IA\n\nPara darte de baja: ${baja}`;
  return enviar({
    from: 'Secretos IA <hola@secretosia.com>',
    to: [email],
    subject: 'Tus 13 secretos de la IA 🎁',
    html, text,
    headers: { 'List-Unsubscribe': `<${baja}>` },
  });
}

// Las 3 habilidades gratis de /gestorias
function confirmarDespacho(email) {
  const baja = `${WEB}/api/avisame?baja=${encodeURIComponent(email)}&f=${firma(email)}`;
  const P = (t) => `<p style="font-size:17px;line-height:1.6;margin:0 0 16px">${t}</p>`;
  return enviar({
    from: 'Secretos IA <hola@secretosia.com>', to: [email], reply_to: 'hola@secretosia.com',
    subject: 'Tus 3 habilidades para el despacho',
    html: `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#fbf6ea;font-family:Segoe UI,Arial,sans-serif;color:#14231f"><div style="max-width:560px;margin:0 auto;padding:36px 24px"><div style="font-size:14px;font-weight:800;color:#0c3b36">SECRETOS IA · DESPACHO IA</div><h1 style="font-size:28px;line-height:1.18;margin:20px 0 16px;color:#0c3b36">Pruébalas con un caso de hoy.</h1>${P('Aquí tienes las tres: cuadrar el 303 con el 390, reclamar los papeles al que no entrega y contestar al «¿por qué pago tanto?».')}<p style="text-align:center;margin:26px 0"><a href="${WEB}/gestorias-gratis" style="display:inline-block;background:#ffc02e;color:#1c1503;font-weight:900;font-size:18px;text-decoration:none;padding:16px 28px;border-radius:12px">Abrir mis 3 habilidades</a></p>${P('Copias una, la pegas en ChatGPT, Gemini o Claude y le das tus notas. Cada una lleva un ejemplo inventado para probarla en dos minutos.')}${P('Si alguna no te da lo que esperabas, contesta a este correo y cuéntanos qué te ha devuelto.')}${P('<b>Secretos IA</b>')}<p style="font-size:12px;line-height:1.5;color:#53655f;border-top:1px solid #ddd5c1;padding-top:16px;margin:0">Te escribimos porque has pedido las 3 habilidades en secretosia.com. Secretos IA es una marca de Drakarsia, S.L. · Reus (Tarragona). <a href="${baja}" style="color:#53655f">Date de baja aquí</a> con un clic.</p></div></body></html>`,
    text: `Tus 3 habilidades para el despacho: ${WEB}/gestorias-gratis\n\nCopias una, la pegas en ChatGPT, Gemini o Claude y le das tus notas. Cada una lleva un ejemplo inventado.\n\nSecretos IA, marca de Drakarsia, S.L. Para darte de baja: ${baja}`,
    headers: { 'List-Unsubscribe': `<${baja}>` },
  });
}

export function correoEnlace(email, us) {
  const url = `${WEB}/${us ? 'estudio-eeuu' : 'estudio'}?utm_content=enlace`;
  const pc = us ? 'tu computadora' : 'tu ordenador';
  const precio = us ? '$19.99 por tiempo limitado. Después, $99.99.' : '19,99 € por tiempo limitado. Después, 99,99 €.';
  return {
    from: 'Secretos IA <hola@secretosia.com>', to: [email], reply_to: 'hola@secretosia.com',
    subject: 'Tu enlace al Estudio de Vídeos con IA 🎬',
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55;color:#111;max-width:560px"><p>¡Hola!</p><p>Aquí tienes el enlace que nos has pedido. Ábrelo en ${pc}:</p><p><a href="${url}" style="display:inline-block;background:#ffc02e;color:#1c1003;padding:15px 24px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:18px">Abrir el Estudio</a></p><p>Cargas la carpeta en tu IA, le dices el tema y te hace el vídeo entero: guion, voz, dibujos, subtítulos y música. Funciona con ChatGPT o Claude (plan de pago) en Windows o Mac.</p><p>Cuesta ${precio}</p><p>¿Dudas? Contesta a este correo.</p><p>— Secretos IA</p><p style="font-size:12px;color:#666">Te lo mandamos porque lo has pedido en secretosia.com. No te hemos apuntado a ninguna lista. Secretos IA es una marca de Drakarsia, S.L. · Reus (Tarragona). Producto independiente, sin relación con Anthropic.</p></div>`,
    text: `Aquí tienes el enlace que nos has pedido. Ábrelo en ${pc}: ${url}\n\nCuesta ${precio}\n\n¿Dudas? Contesta a este correo.\n\nSecretos IA`
  };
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
    // «Mándame el enlace para abrirlo en el ordenador»: un solo correo, sin apuntarlo a la lista. Uno por persona y día, 200 al día en total
    if (cuerpo.enlace) {
      const us = cuerpo.enlace === 'estudio-eeuu';
      if (!us && cuerpo.enlace !== 'estudio') return res.status(400).json({ error: 'Enlace no válido' });
      if (!(await kv(['SET', 'secretosia:enlace:' + crypto.createHash('sha256').update(email).digest('hex').slice(0, 32), '1', 'NX', 'EX', 86400]))) return res.status(200).json({ ok: true });
      const cupo = 'secretosia:enlaces:' + new Date().toISOString().slice(0, 10);
      const van = await kv(['INCR', cupo]); if (van === 1) await kv(['EXPIRE', cupo, 172800]);
      if (van > 200) return res.status(429).json({ error: 'Prueba mañana' });
      await enviar(correoEnlace(email, us));
      return res.status(200).json({ ok: true });
    }
    const despacho = /^despacho/.test(origen);
    const nuevo = await kv(['SADD', LISTA, email]);
    if (!nuevo && despacho) { // ya estaba en la lista por otra cosa: se le mandan igual, una vez al día
      const llave = 'secretosia:muestra:' + crypto.createHash('sha256').update(email).digest('hex').slice(0, 32);
      if (await kv(['SET', llave, '1', 'NX', 'EX', 86400])) await confirmarDespacho(email);
    }
    if (nuevo) {
      await kv(['SREM', BAJAS, email]);
      await kv(['HSET', DATOS, email, JSON.stringify({ fecha: new Date().toISOString(), origen })]);
      const total = await kv(['SCARD', LISTA]);
      await Promise.all([despacho ? confirmarDespacho(email) : confirmar(email), avisarInterno(email, origen, total)]);
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('avisame', e);
    return res.status(500).json({ error: 'No se ha podido guardar' });
  }
}