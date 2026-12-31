// Secretos IA · los 3 correos automáticos de quien pide los 13 secretos gratis: a los 2, 4 y 7 días.
// Lo llama el cron de Vercel una vez por hora (vercel.json). Se puede llamar sin peligro: solo manda lo que toca y nunca dos veces lo mismo.
// Solo escribe a quien se apuntó DESPUÉS de INICIO (desde entonces los formularios avisan de que llegarán correos).
// No escribe a quien ya compró ni a quien se dio de baja. Entre las 9 y las 21 h de España.
import crypto from 'node:crypto';
import { kv, firma, enviar, LISTA, DATOS, BAJAS, WEB } from './avisame.js';

export const ACTIVO = true; // encendido el 28-dic-2026 con el sí de David
const INICIO = '2026-12-28T17:44:00Z';
const HECHOS = 'secretosia:serie'; // hash correo -> último correo de la serie enviado (1, 2 o 3)
const DIA = 24 * 3600 * 1000;
const huella = (email) => crypto.createHash('sha256').update('recordatorio:' + email).digest('hex').slice(0, 32); // la misma de api/pago.js (drakarsia-asistente)

const P = (t) => `<p style="font-size:17px;line-height:1.6;margin:0 0 16px">${t}</p>`;
const BOTON = (t, url) => `<p style="text-align:center;margin:28px 0"><a href="${url}" style="display:inline-block;background:#fbbf24;color:#1c1003;font-weight:900;font-size:18px;text-decoration:none;padding:16px 28px;border-radius:12px">${t}</a></p>`;
const guia = (n) => `${WEB}/guia?utm_content=correo&n=${n}`;

export const SERIE = [
  {
    dias: 2,
    asunto: 'Dile a tu IA que te lleve la contraria',
    titular: 'Tu IA te da la razón en todo. <span style="color:#fbbf24">Quítale esa manía.</span>',
    cuerpo: () => P('Le cuentas una idea y te dice que es buenísima. Siempre. Y así no te sirve de nada.')
      + P('Copia esto y pégaselo la próxima vez:')
      + '<div style="background:#14110c;border:1px solid #57461a;border-radius:12px;padding:18px;margin:0 0 18px;font-size:16px;line-height:1.55;color:#fde68a">Te voy a contar una idea. No me des la razón. Ponte en la piel de alguien que tiene que pagar por ella y no se fía. Dime las 5 pegas más duras que me pondrías y qué tendría que contestarte yo para convencerte.</div>'
      + P('Úsalo antes de pedir un aumento, de vender algo o de lanzarte con un proyecto. Vas a llegar con las respuestas puestas.')
      + P('Pasado mañana te cuento otra cosa: por qué hay quien usa la IA para escribir correos y quien la usa para cobrar.')
  },
  {
    dias: 4,
    asunto: 'Unos juegan con la IA. Otros cobran.',
    titular: 'Unos juegan con la IA. <span style="color:#fbbf24">Otros cobran por ella.</span>',
    cuerpo: () => P('Piensa en una peluquera con las manos llenas de tinte. Suena el teléfono y no puede contestar. Ese cliente cuelga y llama a la siguiente.')
      + P('Diez llamadas perdidas a la semana, la mitad con ganas de cita, a 35&nbsp;€ cada una: <b>700&nbsp;€ al mes que se van</b>. Es un ejemplo, pero haz la cuenta con cualquiera que conozcas.')
      + P('La IA ya sabe contestar ese teléfono, hablar como una persona y dar la cita. Alguien se lo va a montar. Y no tiene por qué ser informático.')
      + P('Lo montas en un día, desde casa. Y el negocio te paga <b>cada mes</b> por tenerlo funcionando.')
      + P('Escucha cómo suena una llamada de verdad y lee gratis lo mejor del primer capítulo:')
      + BOTON('Escuchar la llamada', guia(2) + '#oyela')
  },
  {
    dias: 7,
    asunto: 'O lo haces tú, o lo hace otro',
    titular: 'O lo haces tú, <span style="color:#fbbf24">o lo hace otro.</span>',
    cuerpo: () => P('Hace una semana querías sacarle partido a la IA. ¿Qué has hecho desde entonces?')
      + P('Aquí lo tienes todo masticado:')
      + '<p style="font-size:17px;line-height:1.9;margin:0 0 16px">✓ La recepcionista con IA, lista para vender<br>✓ Cómo montarlo, clic a clic<br>✓ Cuánto cobrar<br>✓ Dónde están tus primeros clientes<br>✓ Los mensajes para vender, ya escritos<br>✓ Un plan de 30 días</p>'
      + P('Cuesta <b>9,99&nbsp;€</b> por tiempo limitado. Después, 49,99&nbsp;€. Lo pagas una vez, con PayPal, Bizum o tarjeta, y lo abres al momento.')
      + BOTON('Lo quiero · 9,99&nbsp;€', guia(3))
      + P('Cuánto ganes depende de los clientes que consigas. El trabajo lo pones tú; el camino, nosotros.')
  }
];

// Quien pidió las 3 habilidades en /gestorias recibe SU serie, no la de la guía
const desp = (n) => `${WEB}/gestorias?utm_content=despacho_correo&n=${n}#precio`;
export const SERIE_D = [
  {
    dias: 2, asunto: '¿Quién te falta por entregar?',
    titular: '¿Quién te falta <span style="color:#fbbf24">por entregar?</span>',
    cuerpo: () => P('Enero va de eso: treinta clientes, treinta versiones de «te lo mando mañana».')
      + P('Prueba esto con tu IA. Escribe la lista tal como la tengas en la cabeza, con códigos en vez de nombres:')
      + '<div style="background:#14110c;border:1px solid #57461a;border-radius:12px;padding:18px;margin:0 0 18px;font-size:16px;line-height:1.55;color:#fde68a">Cliente 1: mandó ventas, faltan compras, avisado lunes. Cliente 2: nada, dos avisos. Cliente 3: todo menos el alquiler. Ordénamelos por urgencia en una tabla: qué falta, cuántos avisos y qué hago hoy. Lo que no sepas, ponlo como «sin dato».</div>'
      + P('En Despacho IA esto ya viene hecho: la habilidad «La lista de lo que falta» y el Excel «Quién me falta».')
      + BOTON('Ver las 50 habilidades', desp(1))
  },
  {
    dias: 4, asunto: 'El 303, el 390 y el euro que no cuadra',
    titular: 'El euro que no cuadra <span style="color:#fbbf24">siempre sale a última hora.</span>',
    cuerpo: () => P('Los cuatro 303 por un lado. El 390 por otro. Y una diferencia que nadie sabe de dónde sale.')
      + P('Lo que gasta la tarde no es la resta: es buscar la factura. Por eso la habilidad del 390 te enseña la operación y te dice por dónde mirar primero.')
      + P('Las otras de enero hacen lo mismo con el 111 y el 190, el 115 y el 180, el 130 y el 347.')
      + BOTON('Quiero las de enero', desp(2))
      + P('Son borradores: quien revisa y firma eres tú.')
  },
  {
    dias: 7, asunto: '19,90 € y te quitas esto de encima',
    titular: 'Una vez pagada, <span style="color:#fbbf24">es para todo el despacho.</span>',
    cuerpo: () => P('Lo que te llevas:')
      + '<p style="font-size:17px;line-height:1.9;margin:0 0 16px">✓ 50 habilidades para ChatGPT, Gemini y Claude<br>✓ El Excel «Quién me falta»<br>✓ La guía de inicio, con protección de datos<br>✓ Factura con tu NIF</p>'
      + P('Cuesta <b>19,90&nbsp;€</b> por tiempo limitado. Después, 49,99&nbsp;€. Un solo pago, sin cuotas.')
      + BOTON('La quiero · 19,90&nbsp;€', desp(3))
      + P('¿Dudas? Contesta a este correo.')
  }
];

// Quien se apuntó en la página de EE. UU. recibe su página y sus precios en dólares
const enDolares = (h) => h.replace(/\/guia\?/g, '/eeuu?').replace(/(\d+),(\d\d)&nbsp;€/g, '$$$1.$2').replace(/(\d+)&nbsp;€/g, '$$$1').replace('PayPal, Bizum o tarjeta', 'PayPal o tarjeta');

export function montar(n, email, us, despacho) {
  const c = (despacho ? SERIE_D : SERIE)[n - 1];
  const baja = `${WEB}/api/avisame?baja=${encodeURIComponent(email)}&f=${firma(email)}`;
  const cuerpo = us ? enDolares(c.cuerpo()) : c.cuerpo();
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#07060a;font-family:Segoe UI,Arial,sans-serif;color:#e7e5e4">
<div style="max-width:560px;margin:0 auto;padding:36px 24px">
  <div style="letter-spacing:.28em;font-size:12px;font-weight:800;color:#fbbf24">SECRETOS IA</div>
  <h1 style="font-size:29px;line-height:1.18;margin:22px 0 18px;color:#ffffff">${c.titular}</h1>
  ${cuerpo}
  <p style="font-size:17px;line-height:1.6;margin:0 0 28px"><b>Secretos IA</b></p>
  <p style="font-size:12px;line-height:1.5;color:#a8a29e;border-top:1px solid #292524;padding-top:16px;margin:0">Publicidad de Secretos IA, marca de Drakarsia, S.L. · Reus (Tarragona). Te escribimos porque pediste ${despacho ? 'las 3 habilidades para gestorías' : 'los 13 secretos'} en <a href="${WEB}" style="color:#a8a29e">secretosia.com</a>. <a href="${baja}" style="color:#a8a29e">Date de baja aquí</a> con un clic.</p>
</div></body></html>`;
  const limpio = (h) => h.replace(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/g, '$2: $1').replace(/&nbsp;/g, ' ').replace(/<br>/g, '\n').replace(/<\/(p|div|h1)>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
  return {
    from: 'Secretos IA <hola@secretosia.com>', to: [email], reply_to: 'hola@secretosia.com', subject: c.asunto, html,
    text: `${limpio(c.titular)}\n\n${limpio(cuerpo)}\n\nSecretos IA\n\nPublicidad de Secretos IA, marca de Drakarsia, S.L. Para darte de baja: ${baja}`,
    headers: { 'List-Unsubscribe': `<${baja}>` }
  };
}

// Qué correo le toca (0 = ninguno). Uno por pasada; si pasaron muchos días, no se acumulan de golpe: mínimo 2 días entre dos
export function toca(alta, ultimo, desdeUltimo, ahora) {
  const n = ultimo + 1;
  if (n > SERIE.length || !(alta >= Date.parse(INICIO))) return 0;
  if (ahora - alta < SERIE[n - 1].dias * DIA) return 0;
  if (ultimo && ahora - desdeUltimo < 1.9 * DIA) return 0;
  return n;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!ACTIVO) return res.status(200).json({ activo: false });
  const hora = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hour12: false }).format(new Date()));
  if (hora < 9 || hora >= 21) return res.status(200).json({ fuera: true });
  if (!(await kv(['SET', 'secretosia:serie:turno', '1', 'NX', 'EX', 600]))) return res.status(200).json({ ocupado: true });
  let enviados = 0;
  try {
    const planas = (await kv(['HGETALL', DATOS])) || [];
    const ahora = Date.now();
    for (let i = 0; i < planas.length && enviados < 40; i += 2) {
      const email = planas[i];
      let alta, us, despacho; try { const d = JSON.parse(planas[i + 1]); alta = Date.parse(d.fecha); us = /^eeuu/.test(d.origen || ''); despacho = /^despacho/.test(d.origen || ''); } catch { continue; }
      if (!(alta >= Date.parse(INICIO))) continue;
      const [ultimo, cuando] = String((await kv(['HGET', HECHOS, email])) || '0|0').split('|').map(Number);
      const n = toca(alta, ultimo, cuando, ahora);
      if (!n) continue;
      if (!(await kv(['SISMEMBER', LISTA, email])) || (await kv(['SISMEMBER', BAJAS, email])) || (await kv(['SISMEMBER', despacho ? 'despacho:compradores' : 'guia:compradores', huella(email)]))) continue;
      await kv(['HSET', HECHOS, email, `${n}|${ahora}`]); // antes de mandar: mejor perder un correo que repetirlo
      await enviar(montar(n, email, us, despacho));
      enviados += 1;
    }
  } catch (e) { console.error('serie', e); return res.status(500).json({ error: 'fallo' }); }
  return res.status(200).json({ enviados });
}
