// Guarda los cómics como commits en el repo de contenido (separado del código).
// Variables de entorno: GITHUB_TOKEN (token de grano fino con permiso Contents: read/write),
// GITHUB_REPO (repo de contenido, "usuario/repo"), GITHUB_BRANCH (por defecto "main").
//
// Estructura en el repo:
//   content/comics.json                       → lista de cómics
//   content/comics/<id>/cover-<rev>.<ext>     → portada
//   content/comics/<id>/<rev>/001.<ext> ...   → páginas de un capítulo, en orden

import { normalizeComic } from "./comics.js";

export const COMICS_PATH = "content/comics.json";
const DEFAULT_API = "https://api.github.com";

export function github(env) {
  const repo = env.GITHUB_REPO;
  const branch = env.GITHUB_BRANCH || "main";
  if (!env.GITHUB_TOKEN || !repo) throw new Error("Faltan GITHUB_TOKEN o GITHUB_REPO en la configuración");

  async function call(path, { method = "GET", body } = {}) {
    const res = await fetch((env.GITHUB_API || DEFAULT_API) + path, {
      method,
      body,
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "dd-origenes-site",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (!res.ok) {
      const err = new Error(`GitHub ${res.status}: ${(await res.text()).slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    return res.status === 204 ? null : res.json();
  }

  async function readComicsAt(ref) {
    try {
      const file = await call(`/repos/${repo}/contents/${COMICS_PATH}?ref=${ref}`);
      const bin = atob(file.content.replace(/\n/g, ""));
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))).map(normalizeComic);
    } catch (e) {
      if (e.status === 404) return [];
      throw e;
    }
  }

  return {
    // Sube un archivo como "blob" de git. `base64` ya viene codificado desde el navegador.
    async createBlob(base64) {
      // Se arma el JSON a mano para no gastar CPU re-codificando archivos grandes.
      const { sha } = await call(`/repos/${repo}/git/blobs`, {
        method: "POST",
        body: `{"encoding":"base64","content":"${base64}"}`,
      });
      return sha;
    },

    async readComics() {
      return readComicsAt(branch);
    },

    // Aplica un cambio en un único commit. `mutate(comics)` devuelve
    // { comics, entries } donde entries son cambios de archivos (sha: null = borrar).
    async commit(message, mutate) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const ref = await call(`/repos/${repo}/git/ref/heads/${branch}`);
        const headSha = ref.object.sha;
        const current = await readComicsAt(headSha);
        const { comics, entries = [] } = await mutate(structuredClone(current));

        const listBlob = await call(`/repos/${repo}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: JSON.stringify(comics, null, 2) + "\n", encoding: "utf-8" }),
        });
        const head = await call(`/repos/${repo}/git/commits/${headSha}`);
        const tree = await call(`/repos/${repo}/git/trees`, {
          method: "POST",
          body: JSON.stringify({
            base_tree: head.tree.sha,
            tree: [...entries, { path: COMICS_PATH, mode: "100644", type: "blob", sha: listBlob.sha }],
          }),
        });
        const commit = await call(`/repos/${repo}/git/commits`, {
          method: "POST",
          body: JSON.stringify({ message, tree: tree.sha, parents: [headSha] }),
        });
        try {
          await call(`/repos/${repo}/git/refs/heads/${branch}`, {
            method: "PATCH",
            body: JSON.stringify({ sha: commit.sha, force: false }),
          });
          return comics;
        } catch (e) {
          // 422 = alguien más guardó al mismo tiempo; se reintenta sobre el commit nuevo.
          if (e.status !== 422) throw e;
        }
      }
      throw new Error("Otro cambio se guardó al mismo tiempo. Probá de nuevo.");
    },
  };
}

// Helpers para armar entradas del árbol
export const addFile = (path, sha) => ({ path, mode: "100644", type: "blob", sha });
export const removeFile = (path) => ({ path, mode: "100644", type: "blob", sha: null });

export const isSha = (s) => typeof s === "string" && /^[0-9a-f]{40}$/.test(s);
export const IMAGE_EXT = ["jpg", "jpeg", "png", "webp"];
export const newRev = () => Date.now().toString(36);
