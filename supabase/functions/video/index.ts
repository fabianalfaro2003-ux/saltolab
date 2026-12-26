// Ímpetu · vídeos del atleta a su entrenador.
// El depósito «videos» es privado y no tiene políticas para la app: esta función, con la clave de servicio, comprueba quién
// pide (atleta, entrenador principal, ayudante o enlace de solo ver) con la base de datos (sl_video_acc) y devuelve un
// enlace firmado para subir (solo el atleta) o para ver (10 minutos). También borra y limpia los de más de 30 días.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

// solo la app puede leer las respuestas desde un navegador: la dirección nueva, la vieja (puente) y la app de Android
const ORIGENES = ["https://impetuapp.com", "https://fabianalfaro2003-ux.github.io", "https://localhost"];
const conOrigen = (req: Request, r: Response) => { const o = req.headers.get("Origin") ?? ""; r.headers.set("Access-Control-Allow-Origin", ORIGENES.includes(o) ? o : ORIGENES[0]); r.headers.set("Vary", "Origin"); return r; };
const CORS = { "Access-Control-Allow-Origin": ORIGENES[0], "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX = 15 * 1024 * 1024, CUPO = 300 * 1024 * 1024;

Deno.serve(async (req) => conOrigen(req, await atiende(req)));
async function atiende(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return out({ error: "método no permitido" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || !["subir", "ver", "borrar"].includes(b.op) || !["a", "h", "c", "r"].includes(b.q) || typeof b.tok !== "string" || b.tok.length > 80
    || typeof b.id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(b.id) || !["mp4", "webm", "mov"].includes(b.ext)
    || (b.ath != null && (typeof b.ath !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(b.ath)))) return out({ error: "petición no válida" }, 400);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const box = sb.storage.from("videos");
  // limpieza de a poco: los vídeos de más de 30 días se borran en cualquier llamada
  const { data: viejos } = await sb.rpc("sl_video_viejos", { lim: 20 });
  if (Array.isArray(viejos) && viejos.length) await box.remove(viejos.map((x: unknown) => typeof x === "string" ? x : (x as { sl_video_viejos: string }).sl_video_viejos));

  const { data: acc, error } = await sb.rpc("sl_video_acc", { q: b.q, tok: b.tok, ath: b.ath ?? null });
  if (error || !acc?.dir) return out({ error: "sin acceso" }, 403);
  const ruta = `${acc.dir}/${acc.ath}/${b.id}.${b.ext}`;

  if (b.op === "subir") {
    if (b.q !== "a") return out({ error: "solo el atleta sube sus vídeos" }, 403);
    const mb = Number(b.mb);
    if (!(mb > 0 && mb * 1048576 <= MAX)) return out({ error: "grande" }, 413);
    const { data: uso } = await sb.rpc("sl_video_uso", { dir: acc.dir });
    if (Number(uso ?? 0) + mb * 1048576 > CUPO) return out({ error: "cupo" }, 507);
    const { data, error: e } = await box.createSignedUploadUrl(ruta);
    if (e || !data) return out({ error: "no se pudo preparar la subida" }, 500);
    return out({ url: data.signedUrl });
  }
  if (b.op === "ver") {
    const { data, error: e } = await box.createSignedUrl(ruta, 600);
    if (e || !data) return out({ error: "no está" }, 404);
    return out({ url: data.signedUrl });
  }
  if (!acc.del) return out({ error: "solo el atleta o el entrenador principal lo borran" }, 403);
  await box.remove([ruta]);
  return out({ ok: true });
}
