const en = {
  lang: "en",
  other: { label: "Español", href: "/es/" },
  title: "Anaquel: your epubs, on a real bookcase",
  description:
    "A self-hosted library for your epubs that looks like a bookcase. Every book gets its own spine and cover. Converts formats and sends to Kindle.",
  headline: "Your epubs, on a real bookcase.",
  intro:
    "Anaquel is a library for your home server, or just your computer. Every book has a spine: point at one and it slides off the shelf to show you its cover.",
  notFoundTitle: "A book is missing here",
  notFoundText: "The page you are looking for is not on this shelf. The address may be wrong, or it has moved.",
  notFoundBack: "Back to Anaquel",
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
  openTitle: "Open it",
  openText:
    "Click a book and its cover swings open. The left page tells you what it is about; on the right you download it, convert it or send it to your Kindle.",
  demoNote: "This one is only a sample: on your server, these buttons download, convert and send for real.",
  demoOpen: "Open the book",
  demoClose: "Close the book",
  sampleBlurb:
    "A gentleman from La Mancha reads so many tales of chivalry that he decides to become a knight errant himself. With an old horse, a farmer for a squire and a lady he has never met, he sets out to right the wrongs of the world.",
  creditsTitle: "Built on free software",
  creditsText: "Anaquel is MIT-licensed, and a lot of the work is done by these projects:",
  credits: [
    [
      "calibre",
      "https://calibre-ebook.com",
      "Does every format conversion. It is Kovid Goyal's free ebook manager, under GPL v3. Anaquel runs it as a separate program, and the Docker image installs it from Debian.",
    ],
    ["Astro", "https://astro.build", "Builds the pages and runs the server. MIT."],
    ["fflate and fast-xml-parser", "https://github.com/101arrowz/fflate", "Open the epubs and read their metadata. MIT."],
    ["Nodemailer", "https://nodemailer.com", "Sends the books to Kindle. MIT-0."],
    [
      "Young Serif, Jost, Alegreya, Bodoni Moda and Barlow Condensed",
      "https://fontsource.org",
      "The typefaces, on the page and on the spines, through Fontsource. SIL Open Font License.",
    ],
  ],
  restTitle: "And it does the library work",
  rest: [
    ["Converts", "From epub to AZW3, MOBI, PDF, DOCX or TXT. calibre does it, and it comes in the Docker image."],
    ["Sends to Kindle", "One click and the book goes by email, to as many Kindles as there are at home."],
    ["Takes books in", "Drag epubs onto the page, or copy them into the folder. PDF, MOBI or DOCX? They come in as epubs."],
    ["Finds them", "Search by title or author. Sort by author, title, date or, why not, colour."],
    ["Keeps it simple", "No database. Your folder of epubs is the library, and Anaquel never edits your files. A book you take off the shelf waits in a trash folder."],
    ["Stays yours", "Free, open source and on your own server or computer. No accounts, no tracking."],
  ],
  installTitle: "Install it in three lines",
  installText:
    "On a server, a NAS or a Raspberry Pi with Docker. The installer asks where your epubs are, an optional password and, if you like, your Kindle. The first build takes a few minutes, because it brings calibre along.",
  installAfter: "When it is done, it tells you the address to open. To update, run git pull and ./install.sh again.",
  pcTitle: "No server? Your computer will do",
  pcText:
    "Anaquel runs just as well on a Windows, Mac or Linux computer, and nothing in it is complicated. Install Docker Desktop, which is free for personal use, and open it. Then:",
  pcMac: "On a Mac or Linux, open Terminal and paste the three lines above.",
  pcWindows: "On Windows, open PowerShell and paste these:",
  pcAfter:
    "Unless the installer got another folder, put your epubs in the library folder, inside the anaquel folder, and open http://localhost:4321 in your browser. It works while the computer is on, and phones and tablets on the same Wi-Fi can open it too, with your computer's address instead of localhost.",
  pcZip: "No git? On GitHub, press Code → Download ZIP, unzip it, open the terminal in that folder and run only the last line.",
  copy: "Copy",
  copied: "Copied",
  guide: "Full guide, Kindle setup included",
  foot: "Anaquel is Spanish for a single shelf in a bookcase.",
  by: "Made by {author}. MIT licence.",
  licenses: "Licences",
  trademark: "Kindle is a trademark of Amazon. Anaquel is not affiliated with Amazon.",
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
    "Anaquel es una biblioteca para tu servidor de casa, o para tu propio ordenador. Cada libro tiene su lomo: señala uno y saldrá del estante para enseñarte la portada.",
  notFoundTitle: "Aquí falta un libro",
  notFoundText: "La página que buscas no está en esta estantería. Puede que la dirección esté mal o que se haya movido.",
  notFoundBack: "Volver a Anaquel",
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
  openTitle: "Ábrelo",
  openText:
    "Pulsa un libro y se abre la tapa. La página izquierda te cuenta de qué va; en la derecha lo descargas, lo conviertes o lo mandas a tu Kindle.",
  demoNote: "Este es solo de muestra: en tu servidor, estos botones descargan, convierten y envían de verdad.",
  demoOpen: "Abrir el libro",
  demoClose: "Cerrar el libro",
  sampleBlurb:
    "Un hidalgo de la Mancha lee tantos libros de caballerías que decide hacerse caballero andante. Con un rocín viejo, un labrador por escudero y una dama a la que nunca ha visto, sale a deshacer los entuertos del mundo.",
  creditsTitle: "Hecho con software libre",
  creditsText: "Anaquel tiene licencia MIT, y buena parte del trabajo lo hacen estos proyectos:",
  credits: [
    [
      "calibre",
      "https://calibre-ebook.com",
      "Hace todas las conversiones de formato. Es el gestor de ebooks libre de Kovid Goyal, con licencia GPL v3. Anaquel lo ejecuta como un programa aparte, y la imagen Docker lo instala desde Debian.",
    ],
    ["Astro", "https://astro.build", "Construye las páginas y hace de servidor. MIT."],
    ["fflate y fast-xml-parser", "https://github.com/101arrowz/fflate", "Abren los epubs y leen sus datos. MIT."],
    ["Nodemailer", "https://nodemailer.com", "Envía los libros al Kindle. MIT-0."],
    [
      "Young Serif, Jost, Alegreya, Bodoni Moda y Barlow Condensed",
      "https://fontsource.org",
      "Las tipografías, en la página y en los lomos, a través de Fontsource. SIL Open Font License.",
    ],
  ],
  restTitle: "Y hace el trabajo de una biblioteca",
  rest: [
    ["Convierte", "De epub a AZW3, MOBI, PDF, DOCX o TXT. Lo hace calibre, que viene en la imagen Docker."],
    ["Envía al Kindle", "Un clic y el libro sale por correo, a todos los Kindles que haya en casa."],
    ["Recibe libros", "Arrastra epubs a la página o cópialos en la carpeta. ¿PDF, MOBI o DOCX? Entran convertidos a epub."],
    ["Los encuentra", "Busca por título o autor. Ordena por autor, título, fecha o, por qué no, color."],
    ["Es sencillo", "Sin base de datos. Tu carpeta de epubs es la biblioteca, y Anaquel nunca edita tus archivos. Un libro que quitas espera en una carpeta de papelera."],
    ["Es tuyo", "Gratis, de código abierto y en tu servidor u ordenador. Sin cuentas ni rastreo."],
  ],
  installTitle: "Instálalo con tres líneas",
  installText:
    "En un servidor, un NAS o una Raspberry Pi con Docker. El instalador te pregunta dónde están tus epubs, una contraseña opcional y, si quieres, tu Kindle. La primera vez tarda unos minutos, porque se trae calibre.",
  installAfter: "Al terminar te dice la dirección que tienes que abrir. Para actualizar, git pull y otra vez ./install.sh.",
  pcTitle: "¿Sin servidor? Tu ordenador vale",
  pcText:
    "Anaquel funciona igual de bien en un ordenador con Windows, Mac o Linux, y no tiene ningún misterio. Instala Docker Desktop, que es gratis para uso personal, y ábrelo. Después:",
  pcMac: "En Mac o Linux, abre la Terminal y pega las tres líneas de arriba.",
  pcWindows: "En Windows, abre PowerShell y pega estas:",
  pcAfter:
    "Si no le diste otra carpeta al instalador, mete tus epubs en la carpeta library, dentro de la carpeta anaquel, y abre http://localhost:4321 en el navegador. Funciona mientras el ordenador esté encendido, y desde el móvil o la tablet, en la misma wifi, también entras, con la dirección de tu ordenador en vez de localhost.",
  pcZip: "¿Sin git? En GitHub, pulsa Code → Download ZIP, descomprímelo, abre la terminal en esa carpeta y lanza solo la última línea.",
  copy: "Copiar",
  copied: "Copiado",
  guide: "Guía completa, con la configuración del Kindle",
  foot: "Un anaquel es cada uno de los estantes de una librería.",
  by: "Hecho por {author}. Licencia MIT.",
  licenses: "Licencias",
  trademark: "Kindle es una marca de Amazon. Anaquel no está afiliado a Amazon.",
};

export const copy = { en, es };
