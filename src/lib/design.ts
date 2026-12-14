import { splitTitle } from "./text";

/**
 * Invents a binding for a book. Everything comes from a seed made of title and author,
 * so a book always looks the same, on any server, with nothing to store.
 */

export interface Palette {
  name: string;
  cloth: string;
  ink: string;
  accent: string;
}

// In shelf order: sorting by colour walks this list.
export const PALETTES: Palette[] = [
  { name: "oxblood", cloth: "#6b1a24", ink: "#edd9a8", accent: "#d99a3c" },
  { name: "vermilion", cloth: "#bd3420", ink: "#fbf0d6", accent: "#1c1c1c" },
  { name: "pink", cloth: "#e7a9a4", ink: "#4a1524", accent: "#f7efe0" },
  { name: "tangerine", cloth: "#e2761b", ink: "#23140a", accent: "#fbeecb" },
  { name: "mustard", cloth: "#d9a21b", ink: "#1d1a16", accent: "#7c1f1a" },
  { name: "cream", cloth: "#ece2c8", ink: "#1f2a44", accent: "#c8371f" },
  { name: "olive", cloth: "#5f632a", ink: "#f6f0d8", accent: "#d8b84a" },
  { name: "teal", cloth: "#136a6a", ink: "#f7ecd0", accent: "#f2a33a" },
  { name: "sky", cloth: "#8fb8cc", ink: "#14283a", accent: "#f4e7c5" },
  { name: "cobalt", cloth: "#24479b", ink: "#f3ecd9", accent: "#f0b429" },
  { name: "lilac", cloth: "#a796c4", ink: "#261b3d", accent: "#f6e9c9" },
  { name: "slate", cloth: "#46525e", ink: "#f1eadb", accent: "#e6b34a" },
  { name: "black", cloth: "#1d1d1f", ink: "#ecdcb0", accent: "#d24a2c" },
  { name: "white", cloth: "#f4f1ea", ink: "#1b1b1b", accent: "#1f5fbf" },
];

/** `em` is the average glyph width, used to fit titles without measuring in the browser. */
const FACES = [
  { name: "bodoni", em: 0.5, caps: false },
  { name: "barlow", em: 0.45, caps: true },
  { name: "alegreya", em: 0.5, caps: false },
  { name: "jost", em: 0.53, caps: false },
  { name: "young", em: 0.56, caps: false },
] as const;

export const SPINES = ["plain", "bands", "label", "block", "rules"] as const;
export const COVERS = ["art-below", "art-above", "label"] as const;

type Tone = "cloth" | "ink" | "accent";
export interface Shape {
  d: string;
  tone: Tone;
  /** Stroke width. Filled when absent. */
  stroke?: number;
}

export interface Design {
  palette: Palette;
  paletteIndex: number;
  face: (typeof FACES)[number]["name"];
  caps: boolean;
  spine: (typeof SPINES)[number];
  cover: (typeof COVERS)[number];
  width: number;
  height: number;
  title: string;
  subtitle: string;
  spineSize: number;
  authorSize: number;
  coverSize: number;
  /** English spines read top to bottom; Spanish, French or Italian ones, bottom to top. */
  upward: boolean;
  art: { width: number; height: number; shapes: Shape[] };
}

/** FNV-1a into mulberry32: small, fast and stable across platforms. */
function randomFrom(seed: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const pick = <T>(r: Random, items: readonly T[]): T => items[Math.floor(r() * items.length)]!;
const between = (r: Random, min: number, max: number) => min + r() * (max - min);
const n = (v: number) => Math.round(v * 10) / 10;
const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`;
const rect = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;

// Each motif returns a handful of paths: a big library must not drown the page in nodes.
const MOTIFS: ((r: Random, w: number, h: number) => Shape[])[] = [
  function arcs(r, w, h) {
    const cx = pick(r, [0, w / 2, w]);
    const step = between(r, 13, 24);
    let d = "";
    for (let radius = step; radius < Math.hypot(w, h); radius += step) d += circle(cx, h, radius);
    return [
      { d, tone: "ink", stroke: n(step * between(r, 0.2, 0.45)) },
      { d: circle(cx, h, step * 1.5), tone: "accent" },
    ];
  },
  function hills(r, w, h) {
    const ridge = (base: number, amp: number) => {
      const a = between(r, -amp, amp);
      const b = between(r, -amp, amp);
      return `M0 ${n(base)}C${n(w * 0.3)} ${n(base + a)} ${n(w * 0.6)} ${n(base + b)} ${w} ${n(base - a / 2)}V${h}H0z`;
    };
    return [
      { d: circle(between(r, 0.25, 0.75) * w, h * 0.36, between(r, 22, 38)), tone: "accent" },
      { d: ridge(h * 0.52, 46), tone: "ink" },
      { d: ridge(h * 0.7, 34), tone: "cloth" },
      { d: ridge(h * 0.84, 24), tone: "accent" },
    ];
  },
  function bars(r, w, h) {
    let ink = "";
    let accent = "";
    for (let x = 0; x < w; ) {
      const width = Math.min(between(r, 4, 24), w - x);
      const top = between(r, 0, h * 0.75);
      if (r() < 0.24) accent += rect(x, top, width, h - top);
      else ink += rect(x, top, width, h - top);
      x += width + between(r, 3, 7);
    }
    return [{ d: ink, tone: "ink" }, { d: accent, tone: "accent" }];
  },
  function dots(r, w, h) {
    const columns = pick(r, [6, 8, 10]);
    const cell = w / columns;
    const fx = between(r, 0.4, 1.1);
    const fy = between(r, 0.4, 1.1);
    const chosen = Math.floor(r() * columns * Math.floor(h / cell));
    let ink = "";
    let accent = "";
    let i = 0;
    for (let y = cell / 2; y < h; y += cell) {
      for (let x = cell / 2; x < w; x += cell, i++) {
        const size = cell * (0.1 + 0.36 * (0.5 + 0.5 * Math.sin((x / cell) * fx + (y / cell) * fy)));
        if (i === chosen) accent += circle(x, y, cell * 0.48);
        else ink += circle(x, y, size);
      }
    }
    return [{ d: ink, tone: "ink" }, { d: accent, tone: "accent" }];
  },
  function quarters(r, w, h) {
    const cell = w / pick(r, [4, 5]);
    const paths: Record<"ink" | "accent", string> = { ink: "", accent: "" };
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w - 1; x += cell) {
        const c = n(cell);
        const corner = pick(r, [
          `M${n(x)} ${n(y)}h${c}a${c} ${c} 0 0 1 ${-c} ${c}z`,
          `M${n(x + cell)} ${n(y)}v${c}a${c} ${c} 0 0 1 ${-c} ${-c}z`,
          `M${n(x + cell)} ${n(y + cell)}h${-c}a${c} ${c} 0 0 1 ${c} ${-c}z`,
          `M${n(x)} ${n(y + cell)}v${-c}a${c} ${c} 0 0 1 ${c} ${c}z`,
        ]);
        paths[r() < 0.3 ? "accent" : "ink"] += corner;
      }
    }
    return [{ d: paths.ink, tone: "ink" }, { d: paths.accent, tone: "accent" }];
  },
  function rays(r, w, h) {
    const cx = between(r, 0.3, 0.7) * w;
    const cy = h * between(r, 0.6, 0.95);
    const count = pick(r, [12, 16, 22]);
    const reach = Math.hypot(w, h);
    let d = "";
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const b = a + Math.PI / count;
      d += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * reach)} ${n(cy + Math.sin(a) * reach)}L${n(cx + Math.cos(b) * reach)} ${n(cy + Math.sin(b) * reach)}z`;
    }
    return [{ d, tone: "ink" }, { d: circle(cx, cy, between(r, 24, 40)), tone: "accent" }];
  },
  function stairs(r, w, h) {
    const steps = pick(r, [5, 6, 7]);
    const flip = r() < 0.5;
    let d = "";
    for (let i = 0; i < steps; i++) {
      const width = w / steps;
      const top = h - ((i + 1) * h * 0.86) / steps;
      d += rect(flip ? w - (i + 1) * width : i * width, top, width - 3, h - top);
    }
    const size = between(r, 15, 22);
    return [
      { d, tone: "ink" },
      { d: circle(flip ? w * 0.74 : w * 0.26, h * 0.3, size), tone: "accent" },
    ];
  },
];

/** Rough text width in average glyphs: an "m" takes far more room than an "i". */
export function measure(text: string): number {
  let total = 0;
  for (const c of text) total += /[MWmw@—]/.test(c) ? 1.6 : /[ijltfrI.,;:'’!| ]/.test(c) ? 0.62 : /\p{Lu}/u.test(c) ? 1.3 : 1.06;
  return total;
}

/** The largest size at which the text fits in `length`, on one line or two, within `thickness`. */
export function fitText(units: number, em: number, length: number, thickness: number, max: number) {
  let best = 0;
  for (const lines of [1, 2]) {
    // Words rarely split evenly, so two lines get some slack.
    const perLine = lines === 1 ? units : units / 2 + 4;
    best = Math.max(best, Math.min(length / (perLine * em), thickness / (lines * 1.12), max));
  }
  return n(best);
}

export function designBook(book: {
  title: string;
  authors: string[];
  surname: string;
  language: string;
  pages: number;
}): Design {
  const r = randomFrom(`${book.title}|${book.authors.join("|")}`);
  const { main, subtitle } = splitTitle(book.title);

  const paletteIndex = Math.floor(r() * PALETTES.length);
  const face = pick(r, FACES);
  const spine = pick(r, SPINES);
  const cover = pick(r, COVERS);
  const height = Math.round(between(r, 212, 282));
  // Thickness is the book's real length: a 120-page novella looks thin next to a 900-page brick.
  const width = Math.round(Math.min(68, Math.max(25, 19 + book.pages * 0.055)));

  const em = face.em * (face.caps ? 1.12 : 1);
  // Share the spine between author and title so that neither runs into the other.
  const usable = height - (spine === "bands" ? 50 : 28);
  const authorChars = Math.max(1, measure(book.surname));
  const authorRoom = usable * (spine === "block" ? 0.2 : 0.28);
  const authorSize = n(Math.min(12, Math.max(6.5, authorRoom / (authorChars * em))));
  const titleRoom =
    spine === "block"
      ? usable * 0.72
      : usable - Math.min(authorRoom, authorChars * em * authorSize) - 24;
  const longestWord = Math.max(...main.split(/\s+/).map(measure));
  const coverWidth = height * 0.66 * (cover === "label" ? 0.73 : 1) - (cover === "label" ? 24 : 34);
  const art = cover === "label" ? { width: 200, height: 300 } : { width: 200, height: 160 };

  return {
    palette: PALETTES[paletteIndex]!,
    paletteIndex,
    face: face.name,
    caps: face.caps,
    spine,
    cover,
    width,
    height,
    title: main,
    subtitle,
    spineSize: Math.max(8.5, fitText(measure(main), em, titleRoom * 0.96, width - 9, 25)),
    authorSize,
    coverSize: n(
      Math.max(
        9,
        Math.min(
          30,
          coverWidth / (longestWord * em * 1.04),
          Math.sqrt((coverWidth * height * 0.26) / (measure(main) * em * 1.15)),
        ),
      ),
    ),
    upward: ["es", "fr", "it", "pt", "ca", "gl", "ro"].includes(book.language),
    art: { ...art, shapes: pick(r, MOTIFS)(r, art.width, art.height) },
  };
}

/** The CSS variables that Volume.astro and global.css draw a book from. */
export const designVars = (d: Design): Record<string, string | number> => ({
  "--w": d.width,
  "--h": d.height,
  "--cloth": d.palette.cloth,
  "--ink": d.palette.ink,
  "--accent": d.palette.accent,
  "--spine-size": d.spineSize,
  "--author-size": d.authorSize,
  "--cover-size": d.coverSize,
});
