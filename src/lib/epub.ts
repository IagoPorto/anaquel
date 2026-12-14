import { XMLParser } from "fast-xml-parser";
import { strFromU8, unzipSync } from "fflate";
import { splitAuthors, surname, toPlainText } from "./text";

export interface EpubMeta {
  title: string;
  authors: string[];
  surname: string;
  language: string;
  year: number | null;
  publisher: string;
  description: string;
  pages: number;
}

const MAX_XML_BYTES = 5 * 1024 * 1024;
/** Markup included, a printed page is roughly this much XHTML. */
const BYTES_PER_PAGE = 2400;

const xml = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
});

type Node = string | Record<string, unknown>;

const list = (v: unknown): Node[] => (v === undefined || v === null ? [] : ([v].flat() as Node[]));
const text = (n: Node | undefined): string =>
  (typeof n === "string" ? n : String(n?.["#text"] ?? "")).replace(/\s+/g, " ").trim();

/** Reads an epub's metadata. Throws when the file is not a usable epub. */
export function readEpub(data: Uint8Array): EpubMeta {
  let contentBytes = 0;
  const containerPath = "META-INF/container.xml";

  // The filter sees every entry's size without inflating it, so length is nearly free.
  const first = unzipSync(data, {
    filter: (f) => {
      if (/\.x?html?$/i.test(f.name)) contentBytes += f.originalSize;
      return f.name === containerPath && f.originalSize < MAX_XML_BYTES;
    },
  });
  const container = first[containerPath];
  if (!container) throw new Error("Not an epub: META-INF/container.xml is missing");

  const rootfile = list(xml.parse(strFromU8(container))?.container?.rootfiles?.rootfile)[0];
  const opfPath = typeof rootfile === "object" ? String(rootfile["@full-path"] ?? "") : "";
  const opf = unzipSync(data, {
    filter: (f) => f.name === opfPath && f.originalSize < MAX_XML_BYTES,
  })[opfPath];
  if (!opf) throw new Error("Not an epub: package document is missing");

  const meta = xml.parse(strFromU8(opf))?.package?.metadata ?? {};
  const creators = list(meta.creator);
  const authors = splitAuthors(creators.map(text));
  const firstCreator = creators[0];
  const fileAs = typeof firstCreator === "object" ? String(firstCreator["@file-as"] ?? "") : "";

  const years = list(meta.date)
    .map((d) => Number(text(d).match(/^\d{4}/)?.[0]))
    .filter((y) => y >= 1000 && y <= new Date().getFullYear() + 1);

  return {
    title: text(list(meta.title)[0]),
    authors,
    surname: authors[0] ? surname(authors[0], fileAs) : "",
    language: text(list(meta.language)[0]).toLowerCase().split(/[-_]/)[0] ?? "",
    year: years[0] ?? null,
    publisher: text(list(meta.publisher)[0]),
    description: toPlainText(text(list(meta.description)[0])).slice(0, 4000),
    pages: Math.max(1, Math.round(contentBytes / BYTES_PER_PAGE)),
  };
}
