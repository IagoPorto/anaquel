import type { Strings } from "../lib/i18n";
import { keepCoversInside } from "./shelf";

interface BookData {
  id: string;
  title: string;
  author: string;
  surname: string;
  description: string;
  facts: string[];
  reading: string;
  color: number;
  added: number;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const t = JSON.parse($("strings").dataset.strings!) as Strings;
const shelves = $("shelves");
keepCoversInside(shelves);
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const slots = [...shelves.querySelectorAll<HTMLElement>(".slot")].map((el) => {
  const data = JSON.parse(el.dataset.book!) as BookData;
  return { el, data, haystack: fold(`${data.title} ${data.author}`) };
});
const bySlot = new Map(slots.map((s) => [s.el, s.data]));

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
  $("count-word").textContent = visible.length === 1 ? t.book : t.books;
  $("no-match").hidden = visible.length > 0 || slots.length === 0;
}

search.addEventListener("input", arrange);
sort.addEventListener("change", () => {
  if (document.startViewTransition && !still()) document.startViewTransition(arrange);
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

const tome = $("tome");
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let closing = 0;

shelves.addEventListener("click", (event) => {
  const slot = (event.target as Element).closest<HTMLElement>(".slot");
  const data = slot && bySlot.get(slot);
  if (!slot || !data) return;
  current = data;
  clearTimeout(closing);

  // The front board wears the same cover as the book on the shelf.
  const volume = slot.querySelector<HTMLElement>(".volume")!;
  const front = $("board-front");
  front.className = `board-front ${[...volume.classList].filter((c) => c !== "volume").join(" ")}`;
  front.replaceChildren(volume.querySelector(".cover")!.cloneNode(true));
  tome.style.cssText = slot.style.cssText;

  $("detail-title").textContent = data.title;
  $("detail-author").textContent = data.author;
  $("detail-facts").textContent = data.facts.join(" · ");
  $("detail-reading").textContent = data.reading;
  $("detail-description").replaceChildren(
    ...data.description.split(/\n+/).filter(Boolean).map((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }),
  );
  $("detail-description").scrollTop = 0;
  $<HTMLAnchorElement>("download").href = `/api/books/${data.id}/download`;
  disarm();
  say("");

  tome.classList.remove("open");
  dialog.showModal();
  // Let the closed book land first, then open it.
  void tome.offsetWidth;
  requestAnimationFrame(() => tome.classList.add("open"));
});

/** Closes the book, then the dialog once the cover is shut. */
function shut() {
  if (!dialog.open || !tome.classList.contains("open")) return;
  tome.classList.remove("open");
  closing = window.setTimeout(() => dialog.close(), still() ? 0 : 760);
}

$("close").addEventListener("click", shut);
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  shut();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) shut();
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
  button.ariaBusy = "true";
  say(busy, "busy");
  const [message, kind] = await job(book).catch((): [string, "error"] => [t.offline, "error"]);
  button.disabled = false;
  button.ariaBusy = null;
  if (current === book) say(message, kind);
}

for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-format]")) {
  const format = button.dataset.format!;
  button.addEventListener("click", () =>
    act(button, t.converting.replace("{format}", format.toUpperCase()), async (book) => {
      const { ok, data } = await post(`/api/books/${book.id}/convert`, { format });
      if (!ok) return [data.error === "busy" ? t.busy : t.convertFailed, "error"];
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

// --- Taking a book off the shelf -----------------------------------------

const remove = $<HTMLButtonElement>("remove");

/** The first press only asks; the second takes the book off. */
function disarm() {
  delete remove.dataset.armed;
  remove.textContent = t.remove;
}

remove.addEventListener("click", async () => {
  if (!current) return;
  if (!("armed" in remove.dataset)) {
    remove.dataset.armed = "";
    remove.textContent = t.removeConfirm;
    say(t.removeWhere);
    return;
  }
  const book = current;
  remove.disabled = true;
  remove.ariaBusy = "true";
  say(t.removing, "busy");
  let error = "";
  try {
    const response = await fetch(`/api/books/${book.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    // Already gone counts as done.
    if (!response.ok && response.status !== 404) {
      const data = await response.json().catch(() => ({}));
      error = data.error === "read-only" ? t.removeReadOnly : t.removeFailed;
    }
  } catch {
    error = t.offline;
  }
  remove.disabled = false;
  remove.ariaBusy = null;
  disarm();
  if (error) {
    if (current === book) say(error, "error");
    return;
  }
  if (current === book) {
    say("");
    shut();
  }
  // Once the cover is shut, the gap closes up.
  setTimeout(() => {
    const i = slots.findIndex((s) => s.data === book);
    if (i === -1) return;
    const [slot] = slots.splice(i, 1);
    bySlot.delete(slot!.el);
    slot!.el.remove();
    // The empty bookcase is drawn by the server.
    if (!slots.length) return location.reload();
    if (document.startViewTransition && !still()) document.startViewTransition(arrange);
    else arrange();
  }, still() ? 0 : 800);
});

// --- Uploads --------------------------------------------------------------

const toast = $("toast");
const drop = $("drop");
const upload = $<HTMLInputElement>("upload");

const sources = (upload.dataset.sources ?? "").split(" ").filter(Boolean);
const accepted = new Intl.ListFormat(t.lang, { type: "disjunction" }).format(
  ["epub", ...sources].map((s) => s.toUpperCase()),
);
const UPLOAD_ERRORS: Record<string, keyof Strings> = {
  "too-large": "uploadTooLarge",
  "not-epub": "uploadNotEpub",
  unreadable: "uploadUnreadable",
  unsafe: "uploadUnsafe",
  busy: "busy",
  "no-converter": "uploadNoConverter",
  unsupported: "uploadUnsupported",
};

async function add(files: File[]) {
  if (!files.length) return;
  toast.hidden = false;
  toast.textContent = t.adding;
  const errors: string[] = [];
  for (const file of files) {
    const name = (message: string) => message.replace("{name}", file.name).replace("{formats}", accepted);
    const ext = /\.([^.]+)$/.exec(file.name)?.[1]?.toLowerCase() ?? "";
    if (ext !== "epub" && !sources.includes(ext)) {
      errors.push(name(t.uploadUnsupported));
      continue;
    }
    try {
      let response: Response;
      if (ext === "epub") {
        response = await fetch("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/epub+zip" },
          body: file,
        });
      } else {
        toast.textContent = name(t.convertingUpload);
        const query = new URLSearchParams({ from: ext, name: file.name });
        response = await fetch(`/api/books?${query}`, {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: file,
        });
      }
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({ error: "" }));
        errors.push(name(t[UPLOAD_ERRORS[error] ?? "uploadFailed"] as string));
      }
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
