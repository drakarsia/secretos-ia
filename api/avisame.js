// Secretos IA · lista de espera «Avísame».
// Guarda el correo en la memoria (Upstash, la misma de Drakarsia) y avisa a hola@drakarsia.com.
// Variables en Vercel: KV_REST_API_URL y KV_REST_API_TOKEN (conectar el almacén Upstash al proyecto),
// RESEND_API_KEY (la misma de drakarsia-asistente). Opcional: AVISOS_A (por defecto hola@drakarsia.com).

const LISTA = 'secretosia:lista';      // conjunto de correos
const DATOS = 'secretosia:altas';      // hash correo -> JSON con fecha y origen

async function kv(comando) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Falta la memoria (KV_REST_API_URL y KV_REST_API_TOKEN)');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(comando) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function avisar(email, origen, total) {
  if (!process.env.RESEND_API_KEY) return;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Secretos IA <avisos@drakarsia.com>',
      to: [process.env.AVISOS_A || 'hola@drakarsia.com'],
      subject: `Secretos IA · nuevo en la lista (${total}): ${email}`,
      text: `Se ha apuntado a la lista de espera de secretosia.com:\n\nCorreo: ${email}\nOrigen: ${origen}\nTotal en la lista: ${total}\n\nNo hay que hacer nada: se les avisará cuando se abra la venta.`,
    }),
  }).catch(() => {});
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET' && req.query.clave && req.query.clave === process.env.ADMIN_CLAVE) {
    const correos = (await kv(['SMEMBERS', LISTA])) || [];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).send(`Total: ${correos.length}\n\n` + correos.sort().join('\n'));
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  try {
    const cuerpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const email = String(cuerpo.email || '').trim().toLowerCase().slice(0, 200);
    const origen = String(cuerpo.origen || 'directo').slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Correo no válido' });
    const nuevo = await kv(['SADD', LISTA, email]);
    if (nuevo) {
      await kv(['HSET', DATOS, email, JSON.stringify({ fecha: new Date().toISOString(), origen })]);
      const total = await kv(['SCARD', LISTA]);
      await avisar(email, origen, total);
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('avisame', e);
    return res.status(500).json({ error: 'No se ha podido guardar' });
  }
}