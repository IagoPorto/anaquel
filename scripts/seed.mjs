// Fills a folder with tiny placeholder epubs of public-domain classics, to try Anaquel
// without your own books. The text is filler: only the metadata and the length are real.
import fs from "node:fs";
import path from "node:path";
import { strToU8, zipSync } from "fflate";

const dir = path.resolve(process.argv[2] ?? process.env.LIBRARY_DIR ?? "./library");

// title, author, "surname, name", language, year, pages
const books = [
  ["Don Quijote de la Mancha", "Miguel de Cervantes", "Cervantes, Miguel de", "es", 1605, 980],
  ["La Regenta", "Leopoldo Alas «Clarín»", "", "es", 1884, 820],
  ["Fortunata y Jacinta", "Benito Pérez Galdós", "Pérez Galdós, Benito", "es", 1887, 900],
  ["Los pazos de Ulloa", "Emilia Pardo Bazán", "Pardo Bazán, Emilia", "es", 1886, 320],
  ["Niebla", "Miguel de Unamuno", "Unamuno, Miguel de", "es", 1914, 240],
  ["Cantares gallegos", "Rosalía de Castro", "Castro, Rosalía de", "gl", 1863, 190],
  ["Lazarillo de Tormes", "Anónimo", "", "es", 1554, 110],
  ["La vida es sueño", "Pedro Calderón de la Barca", "Calderón de la Barca, Pedro", "es", 1635, 150],
  ["Rimas y leyendas", "Gustavo Adolfo Bécquer", "Bécquer, Gustavo Adolfo", "es", 1871, 260],
  ["Luces de bohemia", "Ramón del Valle-Inclán", "Valle-Inclán, Ramón del", "es", 1920, 170],
  ["Pride and Prejudice", "Jane Austen", "Austen, Jane", "en", 1813, 380],
  ["Persuasion", "Jane Austen", "Austen, Jane", "en", 1817, 250],
  ["Frankenstein; or, The Modern Prometheus", "Mary Shelley", "Shelley, Mary", "en", 1818, 280],
  ["Moby-Dick; or, The Whale", "Herman Melville", "Melville, Herman", "en", 1851, 720],
  ["Dracula", "Bram Stoker", "Stoker, Bram", "en", 1897, 420],
  ["The Time Machine", "H. G. Wells", "Wells, H. G.", "en", 1895, 120],
  ["The War of the Worlds", "H. G. Wells", "Wells, H. G.", "en", 1898, 210],
  ["Middlemarch", "George Eliot", "Eliot, George", "en", 1871, 880],
  ["Jane Eyre", "Charlotte Brontë", "Brontë, Charlotte", "en", 1847, 560],
  ["Wuthering Heights", "Emily Brontë", "Brontë, Emily", "en", 1847, 400],
  ["The Picture of Dorian Gray", "Oscar Wilde", "Wilde, Oscar", "en", 1890, 270],
  ["Great Expectations", "Charles Dickens", "Dickens, Charles", "en", 1861, 540],
  ["Heart of Darkness", "Joseph Conrad", "Conrad, Joseph", "en", 1899, 115],
  ["Walden", "Henry David Thoreau", "Thoreau, Henry David", "en", 1854, 340],
  ["The Awakening", "Kate Chopin", "Chopin, Kate", "en", 1899, 180],
  ["Alice's Adventures in Wonderland", "Lewis Carroll", "Carroll, Lewis", "en", 1865, 130],
  ["On the Origin of Species", "Charles Darwin", "Darwin, Charles", "en", 1859, 510],
  ["Les Misérables", "Victor Hugo", "Hugo, Victor", "fr", 1862, 1200],
  ["Madame Bovary", "Gustave Flaubert", "Flaubert, Gustave", "fr", 1857, 390],
  ["Vingt mille lieues sous les mers", "Jules Verne", "Verne, Jules", "fr", 1870, 470],
  ["Les Fleurs du mal", "Charles Baudelaire", "Baudelaire, Charles", "fr", 1857, 230],
  ["La Divina Commedia", "Dante Alighieri", "Alighieri, Dante", "it", 1321, 640],
  ["Le avventure di Pinocchio", "Carlo Collodi", "Collodi, Carlo", "it", 1883, 200],
  ["Crime and Punishment", "Fyodor Dostoevsky", "Dostoevsky, Fyodor", "en", 1866, 620],
  ["Anna Karenina", "Leo Tolstoy", "Tolstoy, Leo", "en", 1878, 860],
  ["Metamorphosis", "Franz Kafka", "Kafka, Franz", "en", 1915, 90],
  ["Faust", "Johann Wolfgang von Goethe", "Goethe, Johann Wolfgang von", "de", 1808, 330],
  ["Meditations", "Marcus Aurelius", "", "en", 180, 220],
  ["The Republic", "Plato", "", "en", 1871, 480],
  ["The Art of War", "Sun Tzu", "", "en", 1910, 100],
];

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
for (const book of books) {
  fs.writeFileSync(path.join(dir, `${book[0].replace(/[;:]/g, "")} - ${book[1]}.epub`), makeEpub(book));
}
console.log(`${books.length} placeholder epubs written to ${dir}`);
