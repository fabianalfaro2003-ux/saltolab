// Envía los avisos de Ímpetu. Lo llama pg_cron cada 10 minutos (aviso diario) y la base de datos al momento
// cuando entra un aviso en push_cola ({"ya": true}), siempre con la cabecera x-cron.
// Web: Web Push vacío; el service worker pide sus avisos con sl_push_pend. App de Android: FCM con el canal
// «impetu_avisos», que suena con el tono propio (res/raw/impetu_aviso). FCM solo funciona si existe el secreto
// FCM_CUENTA (el JSON de la cuenta de servicio de Firebase); sin él, esos avisos se quedan sin enviar.
const URL_ = Deno.env.get('SUPABASE_URL')!, KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
const rpc = async (fn: string, body: unknown = {}) => { const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(body) }); return r.ok ? r.json() : null; };
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = (o: unknown) => b64u(new TextEncoder().encode(JSON.stringify(o)));

async function vapidJWT(aud: string, jwk: JsonWebKey) {
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const data = `${enc({ typ: 'JWT', alg: 'ES256' })}.${enc({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://fabianalfaro2003-ux.github.io/saltolab/' })}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data));
  return `${data}.${b64u(sig)}`;
}

// FCM HTTP v1: token de acceso con la cuenta de servicio (dura una hora)
let fcm: { proj: string, tok: string, exp: number } | null = null;
async function fcmToken() {
  const raw = Deno.env.get('FCM_CUENTA'); if (!raw) return null;
  if (fcm && fcm.exp > Date.now() + 60e3) return fcm;
  const sa = JSON.parse(raw), now = Math.floor(Date.now() / 1000);
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const data = `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const jwt = `${data}.${b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(data)))}`;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}` });
  const j = await r.json(); if (!j.access_token) { console.log('fcm token', JSON.stringify(j)); return null; }
  return fcm = { proj: sa.project_id, tok: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
}
type Aviso = { tipo: string, titulo: string, cuerpo: string, ir: string | null, tag: string };
async function fcmSend(token: string, a: Aviso) {
  const f = await fcmToken(); if (!f) return 'sin-fcm';
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${f.proj}/messages:send`, { method: 'POST', headers: { Authorization: `Bearer ${f.tok}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { token, notification: { title: a.titulo, body: a.cuerpo }, data: { ir: a.ir ?? 'home', tipo: a.tipo },
      android: { priority: 'HIGH', notification: { channel_id: 'impetu_avisos', sound: 'impetu_aviso', tag: a.tag, color: '#73E2A7' } } } }) });
  if (r.ok) return 'ok';
  const t = await r.text(); return r.status === 404 || /UNREGISTERED/.test(t) ? 'gone' : (console.log('fcm', r.status, t), 'fail');
}

Deno.serve(async (req) => {
  const cfg = (await (await fetch(`${URL_}/rest/v1/push_cfg?select=*`, { headers: H })).json())[0];
  if (!cfg || req.headers.get('x-cron') !== cfg.cron_secret) return new Response('no', { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.ya) await rpc('sl_push_due');   // el aviso diario de quien ya llegó a su hora pasa a la cola
  const lote: { endpoint: string, canal: string, avisos: Aviso[] }[] = await rpc('sl_push_por_enviar') ?? [];
  const jwts: Record<string, string> = {};
  let ok = 0, gone = 0, fail = 0;
  const del = (ep: string) => rpc('sl_push_del', { endpoint: ep });
  for (const s of lote) {
    try {
      if (s.canal === 'fcm') {
        for (const a of s.avisos) { const r = await fcmSend(s.endpoint.slice(4), a); if (r === 'ok') ok++; else if (r === 'gone') { gone++; await del(s.endpoint); break; } else fail++; }
        continue;
      }
      const aud = new URL(s.endpoint).origin;
      jwts[aud] ??= await vapidJWT(aud, cfg.vapid_jwk);
      const urg = s.avisos.some(a => a.tipo !== 'diario') ? 'high' : 'normal';
      const r = await fetch(s.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: urg, 'Content-Length': '0', Authorization: `vapid t=${jwts[aud]}, k=${cfg.vapid_pub}` } });
      if (r.status === 404 || r.status === 410) { gone++; await del(s.endpoint); }   // el teléfono quitó el permiso o desinstaló la app
      else if (r.ok) ok++; else { fail++; console.log('push', r.status, await r.text()); }
    } catch (e) { fail++; console.log('push error', String(e)); }
  }
  return Response.json({ lote: lote.length, ok, gone, fail });
});
