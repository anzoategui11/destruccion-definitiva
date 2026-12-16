// GET /api/auth/callback → GitHub vuelve aquí después del login.
import { getCookie, cookieHeader, createSession, isAllowed } from "../../../lib/auth.js";

const back = (request, query, cookies = []) => {
  const headers = new Headers({ Location: new URL(`/publicar.html${query}`, request.url).href });
  headers.append("Set-Cookie", cookieHeader("dd_oauth_state", "", { maxAge: 0, path: "/api/auth" }));
  cookies.forEach((c) => headers.append("Set-Cookie", c));
  return new Response(null, { status: 302, headers });
};

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = getCookie(request, "dd_oauth_state");
  if (!code || !state || !expected || state !== expected) return back(request, "?error=estado");

  // Cambia el código por un token del usuario (solo para saber quién es).
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: new URL("/api/auth/callback", request.url).href,
    }),
  });
  const token = (await tokenRes.json().catch(() => ({}))).access_token;
  if (!token) return back(request, "?error=github");

  const userRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "dd-origenes-site" },
  });
  const login = (await userRes.json().catch(() => ({}))).login;
  if (!login) return back(request, "?error=github");
  if (!isAllowed(env, login)) return back(request, "?error=no-autorizado");

  return back(request, "", [await createSession(env, login)]);
}
