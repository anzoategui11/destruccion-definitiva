// GET /api/auth/logout → borra la sesión y vuelve al panel.
import { clearSession } from "../../../lib/auth.js";

export async function onRequestGet({ request }) {
  return new Response(null, {
    status: 302,
    headers: { Location: new URL("/publicar.html", request.url).href, "Set-Cookie": clearSession() },
  });
}
