// Protege todo /api/admin/*: requiere sesión de un usuario autorizado.
import { readSession, json } from "../../../lib/auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  const user = await readSession(request, env);
  if (!user) return json({ error: "Tenés que iniciar sesión." }, 401);

  // Las escrituras solo se aceptan desde el propio sitio.
  if (request.method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "Origen no permitido." }, 403);
  }

  context.data.user = user;
  try {
    return await context.next();
  } catch (e) {
    console.error(e);
    return json({ error: e.message || "Error inesperado." }, e.userStatus || 500);
  }
}
