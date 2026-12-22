// ============================================================
//  DATOS DEL SITIO
//  Edita este archivo para agregar fanarts y universos. Cuando subas imágenes reales, reemplaza las
//  llamadas a ph(...) por rutas, p. ej. "img/comics/mi-comic/portada.jpg"
// ============================================================

// Genera una imagen placeholder (SVG) para usar mientras no hay arte real.
function ph(w, h, label, hue = 340) {
  // Mantiene los placeholders dentro de la paleta violeta (tonos 255–315).
  const hv = 255 + (hue % 60);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hv},38%,26%)"/><stop offset="1" stop-color="hsl(${hv + 10},30%,9%)"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="50%" y="50%" fill="rgba(255,255,255,.75)" font-family="Segoe UI,sans-serif"
      font-size="${Math.round(Math.min(w, h) / 12)}" text-anchor="middle" dominant-baseline="middle">${label}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const SITE = {
  // Sitio donde viven los cómics publicados (repo destruccion-definitiva-contenido).
  contentUrl: "https://destruccion-definitiva-contenido.pages.dev",
  name: "DESTRUCCIÓN DEFINITIVA",
  subtitle: ": ORÍGENES",
  heroImage: ph(1920, 1080, "Imagen principal", 345),
  heroEyebrow: "Un universo, cuatro mundos",
  heroTitle: "DESTRUCCIÓN DEFINITIVA",
  heroText: "Explorá historias, personajes y mundos. Bienvenido al archivo oficial de Orígenes.",
};

// ---------- Cómics ----------
// Los cómics se publican desde "Publicar / editar" y se guardan en el repo de contenido.
// Esta lista es solo para agregar alguno a mano; normalmente queda vacía.
const COMICS = [];

// ---------- Fanarts ----------
const FANARTS = [
  { src: ph(600, 800, "Fanart 1", 345), author: "@artista1" },
  { src: ph(600, 450, "Fanart 2", 200), author: "@artista2" },
  { src: ph(600, 900, "Fanart 3", 120), author: "@artista3" },
  { src: ph(600, 600, "Fanart 4", 40), author: "@artista4" },
  { src: ph(600, 750, "Fanart 5", 280), author: "@artista5" },
  { src: ph(600, 500, "Fanart 6", 170), author: "@artista6" },
  { src: ph(600, 850, "Fanart 7", 0), author: "@artista7" },
  { src: ph(600, 620, "Fanart 8", 230), author: "@artista8" },
];

// ---------- Universos ----------
const UNIVERSES = [
  {
    id: "universo-1",
    name: "Universo 1",
    tagline: "Breve frase que describe este universo.",
    banner: ph(1600, 600, "Universo 1", 345),
    lore: [
      "Descripción detallada del universo: su historia, geografía, reglas, conflictos principales.",
      "Segundo párrafo de lore.",
    ],
    characters: [
      { name: "Personaje A", role: "Protagonista", img: ph(300, 400, "A", 345), bio: "Descripción del personaje." },
      { name: "Personaje B", role: "Antagonista", img: ph(300, 400, "B", 10), bio: "Descripción del personaje." },
      { name: "Personaje C", role: "Secundario", img: ph(300, 400, "C", 30), bio: "Descripción del personaje." },
    ],
  },
  {
    id: "universo-2",
    name: "Universo 2",
    tagline: "Breve frase que describe este universo.",
    banner: ph(1600, 600, "Universo 2", 200),
    lore: ["Descripción detallada del universo."],
    characters: [
      { name: "Personaje A", role: "Protagonista", img: ph(300, 400, "A", 200), bio: "Descripción del personaje." },
      { name: "Personaje B", role: "Secundario", img: ph(300, 400, "B", 220), bio: "Descripción del personaje." },
    ],
  },
  {
    id: "universo-3",
    name: "Universo 3",
    tagline: "Breve frase que describe este universo.",
    banner: ph(1600, 600, "Universo 3", 120),
    lore: ["Descripción detallada del universo."],
    characters: [
      { name: "Personaje A", role: "Protagonista", img: ph(300, 400, "A", 120), bio: "Descripción del personaje." },
    ],
  },
  {
    id: "universo-4",
    name: "Universo 4",
    tagline: "Breve frase que describe este universo.",
    banner: ph(1600, 600, "Universo 4", 40),
    lore: ["Descripción detallada del universo."],
    characters: [
      { name: "Personaje A", role: "Protagonista", img: ph(300, 400, "A", 40), bio: "Descripción del personaje." },
    ],
  },
];
