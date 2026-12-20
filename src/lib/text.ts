/** Turns an epub description (often HTML, sometimes double-escaped) into plain text. */
export function toPlainText(input: string): string {
  return stripTags(decode(input));
}

/** Removes tags until none is left, so "<scr<b>ipt>" cannot turn back into "<script>". */
function stripTags(text: string): string {
  let previous: string;
  do {
    previous = text;
    text = text.replace(/<\s*(br|\/p|\/div|\/li)\b[^>]*>/gi, "\n").replace(/<[^>]*>/g, "");
  } while (text !== previous);
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n\n")
    .trim();
}

/** Double-escaped descriptions carry their tags as &lt;p&gt;: bring them back so they get stripped. */
function decode(input: string): string {
  return input.replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

/** "Thinking in Systems: A Primer (Spanish Edition)" -> { main, subtitle } for the binding. */
export function splitTitle(title: string): { main: string; subtitle: string } {
  const bare = title.replace(/\s*[([][^)\]]*[)\]]/g, "").trim() || title.trim();
  const m = bare.match(/^(.{2,}?)\s*(?:[:;]|\s[-–—]\s)\s*(.+)$/);
  return m ? { main: m[1]!.trim(), subtitle: m[2]!.trim() } : { main: bare, subtitle: "" };
}

/** Splits creators that pack several people in one field. A single comma may be "Surname, Name". */
export function splitAuthors(creators: string[]): string[] {
  return creators
    .flatMap((c) => {
      const parts = c.split(/\s*[;&]\s*/);
      return parts.flatMap((p) => ((p.match(/,/g)?.length ?? 0) > 1 ? p.split(/\s*,\s*/) : [p]));
    })
    .map((a) => a.trim())
    .filter(Boolean);
}

/** Uses the epub's "file-as" so compound surnames (García Márquez) survive. */
export function surname(author: string, fileAs = ""): string {
  const parts = fileAs.split(",");
  const candidate = parts[0]!.trim();
  if (parts.length === 2 && candidate && author.toLowerCase().endsWith(candidate.toLowerCase())) {
    return candidate;
  }
  if (author.includes(",")) return author.split(",")[0]!.trim();
  return author.split(/\s+/).at(-1) ?? author;
}

/** A file name that is safe on disk and in a Content-Disposition header. */
export function safeFileName(name: string): string {
  const clean = name
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f/\\:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+/, "")
    .trim();
  return Array.from(clean).slice(0, 80).join("").trim() || "book";
}
