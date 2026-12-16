// GET /api/auth/login → redirige a "Iniciar sesión con GitHub".
import { cookieHeader } from "../../../lib/auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) return new Response("Falta configurar GITHUB_CLIENT_ID", { status: 500 });
  const state = crypto.randomUUID();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  url.searchParams.set("redirect_uri", new URL("/api/auth/callback", request.url).href);
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "false");
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.href,
      "Set-Cookie": cookieHeader("dd_oauth_state", state, { maxAge: 600, path: "/api/auth" }),
    },
  });
}
