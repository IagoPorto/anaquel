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

/** A minimal DOCX whose image relationships are `rels`, and whose body is `body`. */
export function fakeDocx(rels: string, body = "<w:p><w:r><w:t>Hi</w:t></w:r></w:p>"): Uint8Array {
  return zipSync({
    "[Content_Types].xml": strToU8(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>`),
    "word/document.xml": strToU8(
      `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`,
    ),
    "word/_rels/document.xml.rels": strToU8(
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`,
    ),
  });
}

/** A minimal ODT whose text is `body`. */
export function fakeOdt(body: string): Uint8Array {
  return zipSync({
    mimetype: strToU8("application/vnd.oasis.opendocument.text"),
    "content.xml": strToU8(
      `<office:document-content xmlns:office="o" xmlns:text="t" xmlns:draw="d" xmlns:xlink="http://www.w3.org/1999/xlink"><office:body><office:text>${body}</office:text></office:body></office:document-content>`,
    ),
  });
}
