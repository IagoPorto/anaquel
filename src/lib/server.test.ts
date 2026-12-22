import fs from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { isAuthorized } from "./auth";
import { parseKindleTargets } from "./config";
import { fakeDocx, fakeEpub } from "./testing";

let root: string;
let lib: typeof import("./library");
let kindle: typeof import("./kindle");
let smtp: net.Server;
let mail = "";

const stream = (data: Uint8Array) => new Response(data as Uint8Array<ArrayBuffer>).body!;
const epub = fakeEpub(`<dc:title>Niebla</dc:title><dc:creator>Miguel de Unamuno</dc:creator>`);

beforeAll(async () => {
  // Just enough SMTP to receive one message.
  smtp = net.createServer((socket) => {
    let inData = false;
    socket.write("220 test\r\n");
    socket.on("data", (chunk) => {
      const text = chunk.toString();
      mail += text;
      if (inData) {
        if (!mail.endsWith("\r\n.\r\n")) return;
        inData = false;
        socket.write("250 ok\r\n");
      } else if (/^DATA/i.test(text)) {
        inData = true;
        socket.write("354 go\r\n");
      } else if (/^QUIT/i.test(text)) socket.end("221 bye\r\n");
      else socket.write("250 ok\r\n");
    });
  });
  await new Promise<void>((done) => smtp.listen(0, "127.0.0.1", done));

  root = await fs.mkdtemp(path.join(os.tmpdir(), "anaquel-"));
  vi.stubEnv("LIBRARY_DIR", path.join(root, "books"));
  vi.stubEnv("DATA_DIR", path.join(root, "data"));
  vi.stubEnv("SMTP_HOST", "127.0.0.1");
  vi.stubEnv("SMTP_PORT", String((smtp.address() as net.AddressInfo).port));
  vi.stubEnv("SMTP_USER", "");
  vi.stubEnv("SMTP_FROM", "me@example.com");
  vi.stubEnv("KINDLE_EMAILS", "Ana:ana@kindle.example");
  vi.resetModules();
  lib = await import("./library");
  kindle = await import("./kindle");
});

afterAll(async () => {
  smtp.close();
  await fs.rm(root, { recursive: true, force: true });
});

describe("library", () => {
  it("files uploads by title and never overwrites", async () => {
    expect(await lib.addBook(stream(epub))).toBe("Niebla - Miguel de Unamuno.epub");
    expect(await lib.addBook(stream(epub))).toBe("Niebla - Miguel de Unamuno (2).epub");
    expect(await lib.listBooks()).toHaveLength(2);
  });

  it("rejects files that are not epubs and leaves nothing behind", async () => {
    await expect(lib.addBook(stream(new Uint8Array([1, 2, 3])))).rejects.toThrow("not-epub");
    expect((await fs.readdir(path.join(root, "books"))).filter((f) => f.startsWith("."))).toEqual([]);
  });

  it("turns other formats into epubs only when it can, and leaves nothing behind", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // Without calibre there is no converter; with it, these bytes are no PDF.
    await expect(lib.addBook(stream(new Uint8Array([1, 2, 3])), "pdf", "../../x.pdf")).rejects.toThrow(
      /no-converter|unreadable/,
    );
    expect((await fs.readdir(path.join(root, "books"))).filter((f) => f.startsWith("."))).toEqual([]);
    expect(await lib.listBooks()).toHaveLength(2);
  });

  it("refuses a DOCX that points at files on the server, calibre or not", async () => {
    const docx = fakeDocx(
      `<Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="file:///proc/1/environ" TargetMode="External"/>`,
    );
    await expect(lib.addBook(stream(docx), "docx", "x.docx")).rejects.toThrow("unsafe");
    expect((await fs.readdir(path.join(root, "books"))).filter((f) => f.startsWith("."))).toEqual([]);
  });

  it("finds books in subfolders and skips broken ones", async () => {
    const dir = path.join(root, "books", "sub");
    await fs.mkdir(dir);
    await fs.writeFile(path.join(dir, "x.epub"), epub);
    await fs.writeFile(path.join(dir, "broken.epub"), "nope");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const books = await lib.listBooks();
    expect(books).toHaveLength(3);
    expect(new Set(books.map((b) => b.id)).size).toBe(3);
    await fs.rm(dir, { recursive: true });
    expect(await lib.listBooks()).toHaveLength(2);
  });

  it("takes books off the shelf into .trash, keeping their folder, and never replaces one there", async () => {
    const dir = path.join(root, "books", "Unamuno");
    await fs.mkdir(dir);
    await fs.writeFile(path.join(dir, "Niebla.epub"), epub);
    const conversions = path.join(root, "data", "converted");
    await fs.mkdir(conversions, { recursive: true });

    for (const expected of ["Niebla.epub", "Niebla (2).epub"]) {
      const book = (await lib.listBooks()).find((b) => b.file === path.join("Unamuno", "Niebla.epub"))!;
      await fs.writeFile(path.join(conversions, `${book.id}-1.pdf`), "pdf");
      await fs.writeFile(path.join(conversions, `other-1.pdf`), "pdf");

      expect(await lib.removeBook(book)).toBe(path.join(".trash", "Unamuno", expected));
      expect(await fs.readFile(path.join(root, "books", ".trash", "Unamuno", expected))).toEqual(Buffer.from(epub));
      await expect(fs.access(path.join(dir, "Niebla.epub"))).rejects.toThrow();
      expect(await fs.readdir(conversions)).toEqual(["other-1.pdf"]);
      expect(await lib.listBooks()).toHaveLength(2);
      await fs.writeFile(path.join(dir, "Niebla.epub"), epub);
    }

    const book = (await lib.listBooks()).find((b) => b.file === path.join("Unamuno", "Niebla.epub"))!;
    await fs.rm(path.join(dir, "Niebla.epub"));
    await expect(lib.removeBook(book)).rejects.toThrow("not-found");
    expect(await fs.readdir(path.join(root, "books", ".trash", "Unamuno"))).toHaveLength(2);
    await fs.rm(dir, { recursive: true });
  });

  it("says so when the library folder is read-only", async () => {
    if (process.getuid?.() === 0) return; // root writes anywhere
    const books = path.join(root, "books");
    const book = (await lib.listBooks())[0]!;
    await fs.chmod(books, 0o555);
    try {
      await expect(lib.removeBook(book)).rejects.toThrow("read-only");
    } finally {
      await fs.chmod(books, 0o755);
    }
    expect(await lib.listBooks()).toHaveLength(2);
  });
});

it("mails the epub to the Kindle", async () => {
  const [book] = await lib.listBooks();
  expect(kindle.kindleReady()).toBe(true);
  await kindle.sendToKindle(book!, 0);
  expect(mail).toMatch(/RCPT TO:<ana@kindle\.example>/);
  expect(mail).toMatch(/application\/epub\+zip/);
  expect(mail).toMatch(/filename=Niebla\.epub/);
  await expect(kindle.sendToKindle(book!, 1)).rejects.toThrow("Unknown Kindle");
});

it("parses Kindle targets", () => {
  expect(parseKindleTargets("Ana:a@k.com, b@k.com, bad, X:nope")).toEqual([
    { name: "Ana", address: "a@k.com" },
    { name: "Kindle", address: "b@k.com" },
  ]);
  expect(parseKindleTargets(undefined)).toEqual([]);
});

it("checks the password", () => {
  const basic = (s: string) => `Basic ${Buffer.from(s).toString("base64")}`;
  expect(isAuthorized(null, "", "")).toBe(true);
  expect(isAuthorized(null, "a", "b")).toBe(false);
  expect(isAuthorized(basic("a:b"), "a", "b")).toBe(true);
  expect(isAuthorized(basic("a:c"), "a", "b")).toBe(false);
  // Setting only one of the two must not leave the door open.
  expect(isAuthorized(null, "", "b")).toBe(false);
});
