// POST /api/admin/blob  (cuerpo: la imagen codificada en base64, como texto)
// → { sha }. Sube una imagen al repo sin hacer commit todavía; el commit se hace
// después, con todas las páginas juntas.
import { json } from "../../../lib/auth.js";
import { github } from "../../../lib/github.js";

const MAX_BASE64 = Math.ceil((20 * 1024 * 1024) / 3) * 4; // 20 MB de imagen

export async function onRequestPost({ request, env }) {
  const body = await request.text();
  if (!body) return json({ error: "Archivo vacío." }, 400);
  if (body.length > MAX_BASE64) return json({ error: "La imagen supera los 20 MB." }, 413);
  // Comprobación barata: base64 nunca lleva comillas ni barras invertidas.
  if (body.includes('"') || body.includes("\\")) return json({ error: "Formato inválido." }, 400);
  const sha = await github(env).createBlob(body);
  return json({ sha });
}
