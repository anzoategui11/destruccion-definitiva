// Sesión firmada (HMAC-SHA256) guardada en una cookie HttpOnly.
// Variables de entorno usadas: SESSION_SECRET, ALLOWED_USERS.

const enc = new TextEncoder();
export const SESSION_COOKIE = "dd_session";
const SESSION_DAYS = 7;

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlText = (text) => b64url(enc.encode(text));
const fromB64urlText = (s) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

async function sign(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Usuarios de GitHub autorizados a publicar (lista separada por comas).
export function isAllowed(env, user) {
  const list = (env.ALLOWED_USERS || "").split(",").map((u) => u.trim().toLowerCase()).filter(Boolean);
  return !!user && list.includes(user.toLowerCase());
}

export function getCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

export function cookieHeader(name, value, { maxAge, path = "/" } = {}) {
  return `${name}=${value}; Path=${path}; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function createSession(env, user) {
  if (!env.SESSION_SECRET) throw new Error("Falta SESSION_SECRET");
  const payload = b64urlText(JSON.stringify({ u: user, exp: Date.now() + SESSION_DAYS * 864e5 }));
  const value = `${payload}.${await sign(env.SESSION_SECRET, payload)}`;
  return cookieHeader(SESSION_COOKIE, value, { maxAge: SESSION_DAYS * 86400 });
}

export const clearSession = () => cookieHeader(SESSION_COOKIE, "", { maxAge: 0 });

// Devuelve el usuario de GitHub si la sesión es válida y sigue autorizado; si no, null.
export async function readSession(request, env) {
  const raw = getCookie(request, SESSION_COOKIE);
  if (!raw || !env.SESSION_SECRET) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  if (!safeEqual(sig, await sign(env.SESSION_SECRET, payload))) return null;
  try {
    const { u, exp } = JSON.parse(fromB64urlText(payload));
    if (Date.now() > exp || !isAllowed(env, u)) return null;
    return u;
  } catch {
    return null;
  }
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
