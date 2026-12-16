// GET /api/auth/me → { user } si hay sesión válida, 401 si no.
import { readSession, json } from "../../../lib/auth.js";

export async function onRequestGet({ request, env }) {
  const user = await readSession(request, env);
  return user ? json({ user }) : json({ user: null }, 401);
}
