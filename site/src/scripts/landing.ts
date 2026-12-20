import { designBook, designVars, type Design } from "../../../src/lib/design";
import { splitAuthors, surname } from "../../../src/lib/text";
import { keepCoversInside } from "../../../src/scripts/shelf";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

keepCoversInside($("bookcase"));

// --- The bindery: the app's own generator, running on what the visitor types ---

/** Redraws what Volume.astro rendered. Keep both in step. */
function rebind(volume: HTMLElement, d: Design, author: string, last: string) {
  const part = (name: string) => volume.querySelector<HTMLElement>(`.${name}`)!;
  volume.className = `volume face-${d.face}${d.caps ? " caps" : ""}`;
  part("spine").className = `spine spine-${d.spine}${d.upward ? " upward" : ""}`;
  part("cover").className = `cover cover-${d.cover}`;
  part("spine-title").firstElementChild!.textContent = d.title;
  part("spine-author").textContent = last;
  part("cover-title").textContent = d.title;
  part("cover-author").textContent = author;

  volume.querySelector(".cover-subtitle")?.remove();
  if (d.subtitle) {
    const subtitle = document.createElement("span");
    subtitle.className = "cover-subtitle";
    subtitle.textContent = d.subtitle;
    part("cover-title").after(subtitle);
  }

  const svg = volume.querySelector("svg")!;
  svg.setAttribute("viewBox", `0 0 ${d.art.width} ${d.art.height}`);
  svg.replaceChildren(
    ...d.art.shapes.map((shape) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", shape.d);
      path.setAttribute("fill", shape.stroke ? "none" : `var(--${shape.tone})`);
      if (shape.stroke) {
        path.setAttribute("stroke", `var(--${shape.tone})`);
        path.setAttribute("stroke-width", String(shape.stroke));
      }
      return path;
    }),
  );
}

const form = $<HTMLFormElement>("bindery");
const display = $("display");

form.addEventListener("input", () => {
  const data = new FormData(form);
  const title = String(data.get("title")).trim() || "…";
  const author = String(data.get("author")).trim();
  const pages = Number(data.get("pages"));
  const last = author ? surname(splitAuthors([author])[0] ?? author) : "";
  const design = designBook({
    title,
    authors: author ? [author] : [],
    surname: last,
    language: document.documentElement.lang,
    pages,
  });
  $("page-count").textContent = String(pages);
  for (const [name, value] of Object.entries(designVars(design))) {
    display.style.setProperty(name, String(value));
  }
  for (const volume of display.querySelectorAll<HTMLElement>(".volume")) {
    rebind(volume, design, author, last);
  }
});
form.addEventListener("submit", (event) => event.preventDefault());

// --- Copy the commands ----------------------------------------------------

for (const terminal of document.querySelectorAll<HTMLElement>(".terminal")) {
  const copy = terminal.querySelector<HTMLButtonElement>(".copy")!;
  const code = terminal.querySelector("code")!;
  const label = copy.textContent;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent!);
      copy.textContent = copy.dataset.copied!;
      setTimeout(() => (copy.textContent = label), 2000);
    } catch {
      getSelection()?.selectAllChildren(code);
    }
  });
}

// --- The open book: opens when it comes into view, and on demand ---

const tome = $("demo-tome");
const toggle = $<HTMLButtonElement>("demo-toggle");
const relabel = () => {
  toggle.textContent = tome.classList.contains("open") ? toggle.dataset.close! : toggle.dataset.open!;
};
toggle.addEventListener("click", () => {
  tome.classList.toggle("open");
  relabel();
});

// It starts open, so it shows without JavaScript. With it, it waits to be seen.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  tome.classList.remove("open");
  relabel();
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.disconnect();
      setTimeout(() => {
        tome.classList.add("open");
        relabel();
      }, 350);
    },
    { threshold: 0.6 },
  );
  seen.observe(tome);
}
