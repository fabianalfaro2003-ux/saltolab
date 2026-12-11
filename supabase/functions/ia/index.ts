// Ímpetu · IA (foto del plato y coach de nutrición) con Claude.
// La clave ANTHROPIC_API_KEY es un secreto de Supabase: nunca va en la app.
// Solo para usuarios con cuenta; 20 usos al mes por cuenta (función sl_ia_usar en la base de datos).
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const LANG: Record<string, string> = { es: "español", en: "English", pt: "português" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return out({ error: "método no permitido" }, 405);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return out({ error: "La IA todavía no está configurada." }, 503);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await sb.auth.getUser((req.headers.get("Authorization") ?? "").replace(/^Bearer /, ""));
  if (!user) return out({ error: "Entra con tu cuenta para usar la IA." }, 401);

  const b = await req.json().catch(() => null);
  const lang = LANG[b?.lang] ?? "español";
  if (b?.mode === "foto" && !(typeof b.img === "string" && b.img.length < 1_500_000 && /^[A-Za-z0-9+/=]+$/.test(b.img))) return out({ error: "foto no válida" }, 400);
  if (b?.mode === "coach" && !(typeof b.q === "string" && b.q.trim() && b.q.length <= 500)) return out({ error: "pregunta no válida" }, 400);
  if (b?.mode !== "foto" && b?.mode !== "coach") return out({ error: "modo no válido" }, 400);

  // cuenta el uso antes de llamar a Claude; si se pasa del límite, la base de datos lo rechaza
  const { data: left, error: qe } = await sb.rpc("sl_ia_usar", { p_uid: user.id });
  if (qe) return out({ error: /límite/.test(qe.message) ? "Ya usaste los 20 usos de la IA de este mes." : "No se pudo comprobar tu límite." }, 429);

  const client = new Anthropic();
  try {
    if (b.mode === "foto") {
      const r = await client.beta.messages.create({
        model: "claude-opus-5-5", max_tokens: 2000,
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema: {
          type: "object", additionalProperties: false, required: ["alimentos"],
          properties: { alimentos: { type: "array", items: { type: "object", additionalProperties: false, required: ["nombre", "gramos"],
            properties: { nombre: { type: "string" }, gramos: { type: "integer" } } } } } } } },
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b.img } },
          { type: "text", text: `Lista los alimentos que se ven en este plato con un nombre corto y genérico en ${lang} (por ejemplo «arroz blanco», «pechuga de pollo», «aguacate») y los gramos que estimas de cada uno. Si la foto no muestra comida, devuelve la lista vacía.` }] }],
      });
      if (r.stop_reason === "refusal") return out({ error: "No se pudo analizar esta foto.", left });
      const t = r.content.find((c) => c.type === "text");
      const items = JSON.parse(t && t.type === "text" ? t.text : "{}").alimentos ?? [];
      return out({ items: items.filter((x: { gramos: number }) => x.gramos > 0 && x.gramos < 3000).slice(0, 12), left });
    }
    const r = await client.beta.messages.create({
      model: "claude-opus-5-5", max_tokens: 1500,
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      output_config: { effort: "low" },
      system: `Eres el coach de nutrición deportiva de la app Ímpetu. Responde en ${lang}, en 120 palabras como máximo y sin formato markdown. Basa tus consejos en las posturas de la ISSN, el ACSM y el COI, y no inventes cifras. No das diagnósticos ni tratamientos: ante síntomas, lesiones, embarazo, menores de edad con dietas restrictivas o señales de un trastorno de la alimentación, recomienda consultar a un profesional de la salud.`,
      messages: [{ role: "user", content: `Datos del atleta de hoy (pueden faltar): ${JSON.stringify(b.ctx ?? {}).slice(0, 1500)}\n\nPregunta: ${b.q.trim()}` }],
    });
    if (r.stop_reason === "refusal") return out({ error: "No puedo responder a eso.", left });
    return out({ txt: r.content.filter((c) => c.type === "text").map((c) => c.type === "text" ? c.text : "").join("").trim(), left });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return out({ error: "La IA está saturada; prueba en un momento.", left }, 503);
    if (e instanceof Anthropic.APIError) return out({ error: `Error de la IA (${e.status}).`, left }, 502);
    return out({ error: "Error inesperado.", left }, 500);
  }
});
