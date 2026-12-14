import { strToU8, zipSync } from "fflate";

/** Builds a minimal epub in memory for tests. */
export function fakeEpub(metadata: string, text = "<html><body>Hi</body></html>"): Uint8Array {
  return zipSync({
    mimetype: strToU8("application/epub+zip"),
    "META-INF/container.xml": strToU8(
      `<container><rootfiles><rootfile full-path="OPS/book.opf"/></rootfiles></container>`,
    ),
    "OPS/book.opf": strToU8(
      `<package xmlns:opf="o" xmlns:dc="d"><metadata>${metadata}</metadata></package>`,
    ),
    "OPS/text.xhtml": strToU8(text),
  });
}
