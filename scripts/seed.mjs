// Fills a folder with tiny placeholder epubs of public-domain classics, to try Anaquel
// without your own books. The text is filler: only the metadata and the length are real.
import fs from "node:fs";
import path from "node:path";
import { strToU8, zipSync } from "fflate";
import { classics } from "./classics.mjs";

const dir = path.resolve(process.argv[2] ?? process.env.LIBRARY_DIR ?? "./library");

const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function makeEpub([title, author, fileAs, language, year, pages]) {
  const filler = `<p>${esc(title)}. This is a placeholder book made by the seed script.</p>\n`;
  const body = filler.repeat(Math.ceil((pages * 2400) / Buffer.byteLength(filler)));
  return zipSync({
    mimetype: [strToU8("application/epub+zip"), { level: 0 }],
    "META-INF/container.xml": strToU8(
      `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
    ),
    "OEBPS/content.opf": strToU8(
      `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf"><dc:identifier id="id">urn:anaquel:${esc(title)}</dc:identifier><dc:title>${esc(title)}</dc:title><dc:creator opf:role="aut"${fileAs ? ` opf:file-as="${esc(fileAs)}"` : ""}>${esc(author)}</dc:creator><dc:language>${language}</dc:language><dc:date>${String(year).padStart(4, "0")}</dc:date></metadata><manifest><item id="t" href="text.xhtml" media-type="application/xhtml+xml"/><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/></manifest><spine toc="ncx"><itemref idref="t"/></spine></package>`,
    ),
    "OEBPS/toc.ncx": strToU8(
      `<?xml version="1.0" encoding="utf-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head/><docTitle><text>${esc(title)}</text></docTitle><navMap><navPoint id="n1" playOrder="1"><navLabel><text>${esc(title)}</text></navLabel><content src="text.xhtml"/></navPoint></navMap></ncx>`,
    ),
    "OEBPS/text.xhtml": strToU8(
      `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${esc(title)}</title></head><body><h1>${esc(title)}</h1>${body}</body></html>`,
    ),
  });
}

fs.mkdirSync(dir, { recursive: true });
for (const book of classics) {
  fs.writeFileSync(path.join(dir, `${book[0].replace(/[;:]/g, "")} - ${book[1]}.epub`), makeEpub(book));
}
console.log(`${classics.length} placeholder epubs written to ${dir}`);
