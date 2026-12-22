// ============================================================
//  DATOS DEL SITIO
//  Edita este archivo para agregar cómics, capítulos, fanarts
//  y universos. Cuando subas imágenes reales, reemplaza las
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

// Genera N páginas placeholder para un episodio.
function phPages(n, title, hue) {
  return Array.from({ length: n }, (_, i) => ph(760, 1100, `${title} · pág. ${i + 1}`, hue));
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
// Cómic → temporadas (`seasons`) → capítulos (`chapters`) → `pages`: imágenes en orden de lectura.
const COMICS = [
  {
    id: "comic-1",
    title: "Título del cómic 1",
    author: "Autor",
    genres: ["Acción", "Fantasía"],
    universe: "universo-1",
    cover: ph(600, 800, "Portada 1", 345),
    description: "Sinopsis del cómic. Reemplaza este texto con la descripción real.",
    seasons: [
      { num: 1, title: "", chapters: [
        { num: 1, title: "", date: "2026-12-01", thumb: ph(400, 250, "Cap. 1", 345), pages: phPages(6, "Cap. 1", 345) },
        { num: 2, title: "", date: "2026-12-08", thumb: ph(400, 250, "Cap. 2", 345), pages: phPages(6, "Cap. 2", 345) },
      ] },
      { num: 2, title: "El regreso", chapters: [
        { num: 1, title: "", date: "2026-12-15", thumb: ph(400, 250, "T2 · Cap. 1", 345), pages: phPages(4, "T2 · Cap. 1", 345) },
      ] },
    ],
  },
  {
    id: "comic-2",
    title: "Título del cómic 2",
    author: "Autor",
    genres: ["Ciencia ficción"],
    universe: "universo-2",
    cover: ph(600, 800, "Portada 2", 200),
    description: "Sinopsis del cómic.",
    seasons: [
      { num: 1, title: "", chapters: [
        { num: 1, title: "", date: "2026-11-20", thumb: ph(400, 250, "Cap. 1", 200), pages: phPages(5, "Cap. 1", 200) },
      ] },
    ],
  },
  {
    id: "comic-3",
    title: "Título del cómic 3",
    author: "Autor",
    genres: ["Misterio"],
    universe: "universo-3",
    cover: ph(600, 800, "Portada 3", 120),
    description: "Sinopsis del cómic.",
    seasons: [
      { num: 1, title: "", chapters: [
        { num: 1, title: "", date: "2026-11-10", thumb: ph(400, 250, "Cap. 1", 120), pages: phPages(5, "Cap. 1", 120) },
      ] },
    ],
  },
  {
    id: "comic-4",
    title: "Título del cómic 4",
    author: "Autor",
    genres: ["Drama"],
    universe: "universo-4",
    cover: ph(600, 800, "Portada 4", 40),
    description: "Sinopsis del cómic.",
    seasons: [],
  },
];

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
