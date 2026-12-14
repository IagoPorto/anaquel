import type { Strings } from "../lib/i18n";

interface BookData {
  id: string;
  title: string;
  author: string;
  surname: string;
  description: string;
  facts: string[];
  color: number;
  added: number;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const t = JSON.parse($("strings").dataset.strings!) as Strings;
const shelves = $("shelves");
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const slots = [...shelves.querySelectorAll<HTMLElement>(".slot")].map((el) => {
  const data = JSON.parse(el.dataset.book!) as BookData;
  return { el, data, haystack: fold(`${data.title} ${data.author}`) };
});
const bySlot = new Map(slots.map((s) => [s.el, s.data]));

// --- Keep an opened cover inside the window -------------------------------

function makeRoom(event: Event) {
  const slot = (event.target as Element).closest<HTMLElement>(".slot");
  if (!slot) return;
  const box = slot.getBoundingClientRect();
  const height = slot.querySelector<HTMLElement>(".volume")!.offsetHeight;
  // Roughly what the turned book takes, perspective included.
  const right = box.left + height * 0.7 + box.width * 0.5;
  const over = right - document.documentElement.clientWidth + 12;
  slot.style.setProperty("--shift", `${over > 0 ? -over : 0}px`);
}
shelves.addEventListener("pointerover", makeRoom);
shelves.addEventListener("focusin", makeRoom);

// --- Search and sort ------------------------------------------------------

const search = $<HTMLInputElement>("search");
const sort = $<HTMLSelectElement>("sort");
const collator = new Intl.Collator(t.lang, { numeric: true });

const orders: Record<string, (a: BookData, b: BookData) => number> = {
  surname: (a, b) => collator.compare(a.surname, b.surname) || collator.compare(a.title, b.title),
  title: (a, b) => collator.compare(a.title, b.title),
  color: (a, b) => a.color - b.color || collator.compare(a.surname, b.surname),
  added: (a, b) => b.added - a.added,
};

function arrange() {
  const words = fold(search.value).split(/\s+/).filter(Boolean);
  const visible = slots.filter((s) => words.every((w) => s.haystack.includes(w)));
  visible.sort((a, b) => orders[sort.value]!(a.data, b.data));
  shelves.replaceChildren(...visible.map((s) => s.el));
  $("count").textContent = String(visible.length);
  $("no-match").hidden = visible.length > 0 || slots.length === 0;
}

search.addEventListener("input", arrange);
sort.addEventListener("change", () => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !still) document.startViewTransition(arrange);
  else arrange();
});

// --- Detail ---------------------------------------------------------------

const dialog = $<HTMLDialogElement>("detail");
const status = $("status");
let current: BookData | null = null;

function say(message: string, kind: "busy" | "ok" | "error" | "" = "") {
  status.textContent = message;
  status.dataset.kind = kind;
}

shelves.addEventListener("click", (event) => {
  const slot = (event.target as Element).closest<HTMLElement>(".slot");
  const data = slot && bySlot.get(slot);
  if (!slot || !data) return;
  current = data;

  const volume = slot.querySelector(".volume")!.cloneNode(true) as HTMLElement;
  const holder = $("detail-cover");
  holder.style.cssText = slot.style.cssText;
  holder.replaceChildren(volume);

  $("detail-title").textContent = data.title;
  $("detail-author").textContent = data.author;
  $("detail-facts").textContent = data.facts.join(" · ");
  $("detail-description").replaceChildren(
    ...data.description.split(/\n+/).filter(Boolean).map((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }),
  );
  $<HTMLAnchorElement>("download").href = `/api/books/${data.id}/download`;
  say("");
  dialog.showModal();
});

$("close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

async function post(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, data: await response.json().catch(() => ({})) };
}

/** Runs one action at a time, and only reports if the same book is still open. */
async function act(button: HTMLButtonElement, busy: string, job: (book: BookData) => Promise<[string, "ok" | "error"]>) {
  if (!current) return;
  const book = current;
  button.disabled = true;
  say(busy, "busy");
  const [message, kind] = await job(book).catch((): [string, "error"] => [t.offline, "error"]);
  button.disabled = false;
  if (current === book) say(message, kind);
}

for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-format]")) {
  const format = button.dataset.format!;
  button.addEventListener("click", () =>
    act(button, t.converting.replace("{format}", format.toUpperCase()), async (book) => {
      const { ok } = await post(`/api/books/${book.id}/convert`, { format });
      if (!ok) return [t.convertFailed, "error"];
      const link = document.createElement("a");
      link.href = `/api/books/${book.id}/download?format=${format}`;
      link.download = "";
      link.click();
      return [t.converted, "ok"];
    }),
  );
}

for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-kindle]")) {
  button.addEventListener("click", () =>
    act(button, t.sending.replace("{name}", button.dataset.name!), async (book) => {
      const { ok, data } = await post(`/api/books/${book.id}/kindle`, {
        target: Number(button.dataset.kindle),
      });
      if (ok) return [t.sent, "ok"];
      return [data.error === "kindle-too-large" ? t.kindleTooLarge : t.sendFailed, "error"];
    }),
  );
}

// --- Uploads --------------------------------------------------------------

const toast = $("toast");
const drop = $("drop");
const upload = $<HTMLInputElement>("upload");

async function add(files: File[]) {
  if (!files.length) return;
  toast.hidden = false;
  toast.textContent = t.adding;
  const errors: string[] = [];
  for (const file of files) {
    const name = (message: string) => message.replace("{name}", file.name);
    if (!/\.epub$/i.test(file.name)) {
      errors.push(name(t.uploadNotEpub));
      continue;
    }
    try {
      const response = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/epub+zip" },
        body: file,
      });
      if (response.status === 413) errors.push(name(t.uploadTooLarge));
      else if (response.status === 422) errors.push(name(t.uploadNotEpub));
      else if (!response.ok) errors.push(name(t.uploadFailed));
    } catch {
      errors.push(t.offline);
    }
  }
  if (errors.length < files.length && !errors.length) location.reload();
  else {
    toast.textContent = errors.join("\n");
    setTimeout(() => {
      if (errors.length < files.length) location.reload();
      else toast.hidden = true;
    }, 6000);
  }
}

upload.addEventListener("change", () => {
  add([...(upload.files ?? [])]);
  upload.value = "";
});

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
addEventListener("dragover", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  drop.hidden = false;
});
addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) drop.hidden = true;
});
addEventListener("drop", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  drop.hidden = true;
  add([...event.dataTransfer!.files]);
});

// The browser may restore a typed search after a reload.
if (search.value) arrange();
