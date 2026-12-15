const en = {
  lang: "en",
  other: { label: "Español", href: "/es/" },
  title: "Anaquel: your epubs, on a real bookcase",
  description:
    "A self-hosted library for your epubs that looks like a bookcase. Every book gets its own spine and cover. Converts formats and sends to Kindle.",
  headline: "Your epubs, on a real bookcase.",
  intro:
    "Anaquel is a library for your home server. Every book has a spine: point at one and it slides off the shelf to show you its cover.",
  install: "Install it",
  github: "See it on GitHub",
  hint: "Go on, take one out.",
  tryTitle: "Bind your own book",
  tryText:
    "Type a title and an author. Anaquel invents the binding from those two, so the same book looks the same on every server.",
  fieldTitle: "Title",
  fieldAuthor: "Author",
  fieldPages: "Pages",
  sampleTitle: "The Invisible Man",
  sampleAuthor: "H. G. Wells",
  realTitle: "Bound like paper books",
  thick: "Long books are thick",
  thickText: "The width of a spine comes from how much text the epub holds. You can spot the bricks from across the room.",
  turn: "Spines follow their language",
  turnText: "English titles read from top to bottom. Spanish, French and Italian ones climb up, as printers there do it.",
  restTitle: "And it does the library work",
  rest: [
    ["Converts", "From epub to AZW3, MOBI, PDF, DOCX or TXT, with calibre inside."],
    ["Sends to Kindle", "One click and the book goes by email, to as many Kindles as there are at home."],
    ["Takes books in", "Drag epubs onto the page, or copy them into the folder. PDF, MOBI or DOCX? They come in as epubs."],
    ["Finds them", "Search by title or author. Sort by author, title, date or, why not, colour."],
    ["Keeps it simple", "No database. Your folder of epubs is the library, and Anaquel never changes your files."],
    ["Stays yours", "Free, open source and on your own server. No accounts, no tracking."],
  ],
  installTitle: "On your server in three lines",
  installText:
    "You need Docker. The installer asks where your epubs are, an optional password and, if you like, your Kindle. The first build takes a few minutes, because it brings calibre along.",
  installAfter: "When it is done, it tells you the address to open. To update, run git pull and ./install.sh again.",
  copy: "Copy",
  copied: "Copied",
  guide: "Full guide, Kindle setup included",
  foot: "Anaquel is Spanish for a single shelf in a bookcase.",
  by: "Made by Iago Porto. MIT licence.",
};

export type Copy = typeof en;

const es: Copy = {
  lang: "es",
  other: { label: "English", href: "/" },
  title: "Anaquel: tus epubs, en una estantería de verdad",
  description:
    "Una biblioteca para tus epubs en tu propio servidor, con aspecto de estantería. Cada libro tiene su lomo y su portada. Convierte formatos y envía a Kindle.",
  headline: "Tus epubs, en una estantería de verdad.",
  intro:
    "Anaquel es una biblioteca para tu servidor de casa. Cada libro tiene su lomo: señala uno y saldrá del estante para enseñarte la portada.",
  install: "Instalar",
  github: "Ver en GitHub",
  hint: "Venga, saca uno.",
  tryTitle: "Encuaderna tu libro",
  tryText:
    "Escribe un título y un autor. Anaquel inventa la encuadernación a partir de los dos, así que el mismo libro es igual en todos los servidores.",
  fieldTitle: "Título",
  fieldAuthor: "Autor",
  fieldPages: "Páginas",
  sampleTitle: "El hombre invisible",
  sampleAuthor: "H. G. Wells",
  realTitle: "Encuadernados como los de papel",
  thick: "Los libros largos son gordos",
  thickText: "El ancho del lomo sale de cuánto texto tiene el epub. Los tochos se ven desde la otra punta del salón.",
  turn: "Cada idioma, su lomo",
  turnText: "Los títulos en español, francés o italiano se leen de abajo arriba. Los ingleses bajan, como hacen allí las imprentas.",
  restTitle: "Y hace el trabajo de una biblioteca",
  rest: [
    ["Convierte", "De epub a AZW3, MOBI, PDF, DOCX o TXT, con calibre incluido."],
    ["Envía al Kindle", "Un clic y el libro sale por correo, a todos los Kindles que haya en casa."],
    ["Recibe libros", "Arrastra epubs a la página o cópialos en la carpeta. ¿PDF, MOBI o DOCX? Entran convertidos a epub."],
    ["Los encuentra", "Busca por título o autor. Ordena por autor, título, fecha o, por qué no, color."],
    ["Es sencillo", "Sin base de datos. Tu carpeta de epubs es la biblioteca, y Anaquel nunca cambia tus archivos."],
    ["Es tuyo", "Gratis, de código abierto y en tu servidor. Sin cuentas ni rastreo."],
  ],
  installTitle: "En tu servidor con tres líneas",
  installText:
    "Necesitas Docker. El instalador te pregunta dónde están tus epubs, una contraseña opcional y, si quieres, tu Kindle. La primera vez tarda unos minutos, porque se trae calibre.",
  installAfter: "Al terminar te dice la dirección que tienes que abrir. Para actualizar, git pull y otra vez ./install.sh.",
  copy: "Copiar",
  copied: "Copiado",
  guide: "Guía completa, con la configuración del Kindle",
  foot: "Un anaquel es cada uno de los estantes de una librería.",
  by: "Hecho por Iago Porto. Licencia MIT.",
};

export const copy = { en, es };
