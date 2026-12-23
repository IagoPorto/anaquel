<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# Anaquel

**Tus epubs, en una estantería de verdad.**

Una biblioteca para tu propio servidor donde cada libro tiene su lomo. Pasa el ratón por uno y saldrá del estante y se girará para enseñarte la portada.

**[Web](https://anaquel.iagoporto.com)** · [English](README.md) · **Español**

[![CI](https://github.com/IagoPorto/anaquel/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/anaquel/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-2d5a4a.svg)](LICENSE)
![Autoalojado](https://img.shields.io/badge/autoalojado-Docker-2d5a4a?logo=docker&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-SSR-2d5a4a?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-2d5a4a?logo=typescript&logoColor=white)
![calibre](https://img.shields.io/badge/conversiones-calibre-2d5a4a)

<img src="docs/screenshots/bookcase-es.webp" alt="El puntero recorre una estantería verde llena de clásicos; cada lomo sale del estante al pasar, y un clic abre Jane Eyre">

</div>

Un *anaquel* es cada uno de los estantes de una librería. Los libros de estas imágenes son de prueba, creados con `npm run seed`: Anaquel inventa cada lomo y cada portada a partir del título y el autor.

<table>
  <tr>
    <td width="66%" valign="top"><img src="docs/screenshots/open-book-es.jpg" alt="Moby-Dick abierto: los datos en la página izquierda; descargar, enviar al Kindle y otros formatos en la derecha"></td>
    <td width="17%" valign="top"><img src="docs/screenshots/phone-shelf-es.jpg" alt="La estantería en un móvil"></td>
    <td width="17%" valign="top"><img src="docs/screenshots/phone-book-es.jpg" alt="Un libro abierto en un móvil, en una sola página"></td>
  </tr>
  <tr>
    <td align="center"><sub>Pulsa un libro y se abre la tapa</sub></td>
    <td align="center" colspan="2"><sub>En el móvil</sub></td>
  </tr>
</table>

## Qué hace

- **Inventa una encuadernación para cada libro.** Los colores, la tipografía, el lomo y la portada salen del título y el autor, así que un libro se ve igual siempre y en cualquier servidor.
- **Imita a los libros de verdad.** El grosor sale de lo largo que es el libro. Los lomos en inglés se leen de arriba abajo; los españoles, franceses e italianos, de abajo arriba.
- **Abre el libro.** Púlsalo y la tapa se abre: los datos y la sinopsis están en la página izquierda, y lo que puedes hacer con él, en la derecha.
- **Descarga** el epub, o lo convierte a AZW3, MOBI, PDF, DOCX o TXT. Todas las conversiones las hace [calibre](https://calibre-ebook.com): Anaquel ejecuta su `ebook-convert`, y la imagen Docker ya lo trae.
- **Envía al Kindle** por correo, a todos los Kindles que configures.
- **Recibe libros nuevos** arrastrándolos o directamente desde la carpeta. Los PDF, MOBI, AZW3, AZW, FB2, DOCX, ODT y TXT se convierten a epub al entrar, también con calibre.
- **Quita libros de la estantería** desde el libro abierto, tras preguntar dos veces. El archivo no se borra: pasa a una carpeta oculta `.trash` dentro de la biblioteca, con su subcarpeta, y lo recuperas sacándolo de ahí.
- **Busca y ordena** por autor, título, fecha en que se añadió o color.
- **Habla** español e inglés, según tu navegador.

No hay base de datos: la carpeta de epubs es la biblioteca. Anaquel nunca edita ni renombra tus archivos, y nunca borra un libro: quitarlo de la estantería lo mueve a `.trash`, que vacías tú cuando quieras.

## Instalarlo

En cualquier servidor Linux, NAS o Raspberry Pi con [Docker](https://docs.docker.com/engine/install/):

```bash
git clone https://github.com/IagoPorto/anaquel.git
cd anaquel
./install.sh
```

El instalador te pregunta dónde están tus epubs, qué puerto usar, una contraseña opcional y, si quieres, los datos de tu Kindle. Después construye y arranca Anaquel y te dice su dirección. La primera vez tarda unos minutos, porque la imagen incluye [calibre](https://calibre-ebook.com) para las conversiones.

Para actualizar, `git pull` y otra vez `./install.sh`. Tus ajustes se quedan en `.env`. Dentro de la 1.x, actualizar nunca te pide nada más: [STABILITY.md](STABILITY.md) (en inglés) dice qué se mantiene, desde tus archivos hasta la encuadernación de cada libro.

### En tu propio ordenador

¿Sin servidor? Anaquel funciona igual de bien en un ordenador con Windows, Mac o Linux. Instala [Docker Desktop](https://www.docker.com/products/docker-desktop/) (gratis para uso personal) y ábrelo. Después:

- **Mac o Linux:** abre la Terminal y lanza las tres líneas de arriba.
- **Windows:** abre PowerShell y lanza:

  ```powershell
  git clone https://github.com/IagoPorto/anaquel.git
  cd anaquel
  docker compose up -d --build
  ```

Si no le diste otra carpeta al instalador, mete tus epubs en la carpeta `library` dentro de `anaquel`, y abre [http://localhost:4321](http://localhost:4321). Anaquel funciona mientras el ordenador esté encendido; desde el móvil o la tablet, en la misma wifi, entras con la dirección de tu ordenador, por ejemplo `http://192.168.1.20:4321`. ¿Sin git? En GitHub, elige **Code → Download ZIP**, descomprímelo, abre una terminal en esa carpeta y lanza solo la última línea.

### Instálalo como app

Anaquel se abre también como una app, con su icono y su propia ventana:

- **Ordenador (Chrome o Edge):** el icono de instalar al final de la barra de direcciones, o el menú → *Instalar Anaquel*.
- **iPhone o iPad (Safari):** *Compartir → Añadir a pantalla de inicio*.
- **Android (Chrome):** menú ⋮ → *Instalar app*.

Los navegadores solo instalan apps desde direcciones seguras: `https://` y `localhost`. Desde `http://192.168.1.20:4321`, Android y el ordenador solo crean un acceso directo que se abre en una pestaña. Lo más sencillo para tener https en casa es [Tailscale](https://tailscale.com/kb/1312/serve): activa HTTPS en su consola y ejecuta `tailscale serve --bg 4321` en el servidor. Anaquel acepta las direcciones `*.ts.net` tal cual; si usas tu propio dominio con Caddy o Nginx, añádelo a `ANAQUEL_HOSTS`.

El botón **?** de arriba de la estantería abre una página de ayuda. Te dice si las conversiones y el envío al Kindle están activados, y cómo activarlos.

### A mano

```bash
cp .env.example .env    # pon en LIBRARY_PATH la carpeta de tus epubs
mkdir -p library
docker compose up -d --build
```

Abre `http://tu-servidor:4321`.

### Sin Docker

Necesitas [Node](https://nodejs.org) 24 o posterior y, para las conversiones, calibre:

| Sistema | calibre |
|---|---|
| macOS | `brew install --cask calibre` |
| Debian, Ubuntu | `sudo apt install calibre` |
| Windows | `winget install calibre.calibre` |

O descárgalo de [calibre-ebook.com](https://calibre-ebook.com/download). Anaquel lo busca en el `PATH` o donde lo dejan los instaladores de macOS y Windows, y lo detecta en menos de 30 segundos después de instalarlo, sin reiniciar.

```bash
npm ci && npm run build
LIBRARY_DIR=/ruta/a/los/epubs DATA_DIR=./data PORT=4321 npm start
```

### Ajustes

Todos son opcionales y van en `.env`.

| Variable | Qué es |
|---|---|
| `LIBRARY_PATH` | Carpeta con tus epubs en el servidor. Incluye las subcarpetas. |
| `ANAQUEL_PORT` | Puerto en el servidor. `4321` si no lo pones. |
| `PUID`, `PGID` | Usuario dueño de esa carpeta (`id -u`, `id -g`). Para subir libros hace falta permiso de escritura. |
| `ANAQUEL_HOSTS` | Nombres de dominio a los que responde, además de direcciones IP y nombres de la red de casa (`solaris`, `nas.local`, `*.lan`, `*.home.arpa`, `*.ts.net`). Hace falta detrás de un proxy inverso con dominio público: `libros.ejemplo.com`, o `.ejemplo.com` para sus subdominios. |
| `ANAQUEL_USER`, `ANAQUEL_PASSWORD` | Pide este usuario y contraseña. Sin ellos, cualquiera que llegue al servidor puede usar la biblioteca. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Cuenta de correo con la que se envía al Kindle. |
| `KINDLE_EMAILS` | Uno o varios Kindles: `Ana:ana_123@kindle.com,Leo:leo_456@kindle.com` |

Anaquel está pensado para la red de casa o una VPN como Tailscale. Para ponerlo en internet, pon una contraseña y un proxy inverso con HTTPS.

### Seguridad

- **Pon una contraseña**, salvo que te fíes de todos los de tu red. Tras 10 contraseñas incorrectas, esa dirección espera 15 minutos.
- Anaquel solo responde a los nombres de arriba, así que una web que visites no puede llegar a él a través de tu navegador apuntando su dominio a tu servidor (DNS rebinding). Cualquier otro nombre recibe un *421* hasta que lo añadas a `ANAQUEL_HOSTS`.
- Los DOCX y ODT que apuntan a archivos de fuera, como una imagen enlazada desde el disco del servidor, se rechazan en vez de convertirse, porque calibre copiaría esos archivos dentro del libro. Guarda el documento con las imágenes incrustadas.
- Quien pueda abrir la biblioteca puede quitar libros, así que también por esto conviene la contraseña. No se pierde nada: esperan en `.trash`. Si la carpeta de la biblioteca es de solo lectura, Anaquel lo dice y deja el libro donde está.
- calibre se ejecuta sin las contraseñas del servidor en su entorno, solo unas pocas conversiones pueden esperar turno, y convertir solo empieza desde la página del libro, nunca desde un enlace.

¿Has encontrado un problema de seguridad? Avisa en privado con *Report a vulnerability* de GitHub, no en un issue.

### Enviar al Kindle

1. En Amazon, ve a **Contenido y dispositivos → Preferencias → Configuración de documentos personales**.
2. Copia la dirección de tu Kindle en `KINDLE_EMAILS`.
3. Añade tu dirección de `SMTP_FROM` a los remitentes aprobados en esa misma página. Amazon descarta sin avisar todo lo demás.

Con Gmail, usa `smtp.gmail.com`, el puerto `587` y una [contraseña de aplicación](https://myaccount.google.com/apppasswords): 16 letras que Google crea para un solo programa, porque no deja que otros programas envíen con la contraseña de tu cuenta. Necesita la verificación en dos pasos, solo sirve para enviar y puedes borrarla cuando quieras. Aun así abre el correo de la cuenta, así que guárdala solo en `.env`; lo más tranquilo es una cuenta de Gmail solo para enviar libros. La página de ayuda lo explica paso a paso. Amazon acepta hasta 50 MB por correo.

## Desarrollo

Necesita Node 24.

```bash
npm install
npm run seed    # 40 clásicos de prueba en ./library
npm run dev     # http://localhost:4321
```

`npm run check`, `npm test` y `npm run build` tienen que pasar, y también `npm run e2e`: tests en navegador que arrancan la build con libros de prueba recién creados, en pantalla de ordenador y de móvil, y comprueban la estantería, la búsqueda, el libro abierto, las descargas y quitar un libro. La primera vez, instala su navegador con `npx playwright install chromium`. Las conversiones funcionan cuando calibre está instalado (mira arriba). Hasta entonces, sus botones salen en gris.

| Ruta | Qué hay |
|---|---|
| `src/lib/design.ts` | Inventa las encuadernaciones: paletas, tipografías y portadas |
| `src/lib/epub.ts`, `library.ts` | Leen los epubs y guardan el índice |
| `src/lib/convert.ts`, `kindle.ts` | calibre y el correo |
| `src/components/Volume.astro`, `src/styles/global.css` | Los libros en 3D y la estantería |
| `e2e/` | Los tests en navegador |
| `site/` | La web de presentación |

Las secciones de publicar versiones, la web de presentación y los iconos están en el [README en inglés](README.md#releasing).

## Ideas

- [ ] Catálogo OPDS, para ver la biblioteca desde los lectores de ebooks
- [ ] Estantes por colección o serie
- [ ] Elegir a mano la encuadernación de un libro
- [ ] Otras estanterías: pino, blanca, de noche

## Hecho con

Anaquel es una capa fina sobre software libre que hace buena parte del trabajo:

| Proyecto | Qué hace aquí | Licencia |
|---|---|---|
| [calibre](https://calibre-ebook.com), de Kovid Goyal | Todas las conversiones de formato, en los dos sentidos | GPL v3 |
| [Astro](https://astro.build) y `@astrojs/node` | Las páginas y el servidor | MIT |
| [fflate](https://github.com/101arrowz/fflate) y [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) | Abren los epubs y leen sus metadatos | MIT |
| [Nodemailer](https://nodemailer.com) | Envía los libros al Kindle | MIT-0 |
| Young Serif, Jost, Alegreya, Bodoni Moda y Barlow Condensed, a través de [Fontsource](https://fontsource.org) | Las tipografías, en la página y en los lomos | SIL Open Font License |

calibre no forma parte del código de Anaquel ni se enlaza con él: Anaquel ejecuta `ebook-convert` como un programa aparte, si está instalado. La imagen Docker lo instala desde el paquete `calibre` de Debian, así que la imagen también contiene software GPL v3. Su código está en [github.com/kovidgoyal/calibre](https://github.com/kovidgoyal/calibre) y en Debian.

La imagen Docker contiene calibre, paquetes de Debian y los paquetes de npm, cada uno con su licencia; [NOTICE](NOTICE) dice dónde está el código fuente de cada uno, y la imagen lo lleva en `/usr/share/doc/anaquel/NOTICE`. Las licencias de las tipografías se sirven en `/licenses.txt`, en la app y en la web.

## Licencia

El código de Anaquel es [MIT](LICENSE). calibre y los demás proyectos de arriba mantienen sus licencias. Añade solo libros que tengas derecho a guardar: Anaquel no quita DRM.

Kindle es una marca de Amazon.com, Inc. o sus filiales. Anaquel no está afiliado a Amazon ni cuenta con su respaldo.

Para colaborar, mira [CONTRIBUTING.md](CONTRIBUTING.md); para avisar de un problema de seguridad, [SECURITY.md](SECURITY.md).
