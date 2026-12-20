import { describe, expect, it } from "vitest";
import { Attempts } from "./auth";
import { calibreEnv, hasOutsideReferences } from "./convert";
import { isAllowedHost, parseHosts } from "./hosts";
import { fakeDocx, fakeOdt } from "./testing";

const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const rel = (type: string, target: string, external = false) =>
  `<Relationship Id="r${Math.random().toString(36).slice(2)}" Type="${REL}/${type}" Target="${target}"${external ? ' TargetMode="External"' : ""}/>`;

describe("documents that point outside themselves", () => {
  it("refuses a DOCX image that lives outside the file", () => {
    expect(hasOutsideReferences(fakeDocx(rel("image", "file:///proc/1/environ", true)))).toBe(true);
    expect(hasOutsideReferences(fakeDocx(rel("image", "/etc/passwd", true)))).toBe(true);
    expect(hasOutsideReferences(fakeDocx(rel("image", "https://example.com/a.png", true)))).toBe(true);
    expect(hasOutsideReferences(fakeDocx(rel("image", "file:///etc/passwd")))).toBe(true);
  });

  it("refuses Word fields that pull in other files", () => {
    const field = `<w:p><w:r><w:instrText> INCLUDEPICTURE "/etc/passwd" \\d </w:instrText></w:r></w:p>`;
    expect(hasOutsideReferences(fakeDocx("", field))).toBe(true);
    expect(hasOutsideReferences(fakeDocx("", `<w:fldSimple w:instr=' INCLUDETEXT "/etc/hosts" '/>`))).toBe(true);
  });

  it("accepts ordinary DOCX files, web links included", () => {
    expect(hasOutsideReferences(fakeDocx(""))).toBe(false);
    expect(hasOutsideReferences(fakeDocx(rel("image", "media/image1.png")))).toBe(false);
    expect(hasOutsideReferences(fakeDocx(rel("hyperlink", "https://example.com/", true)))).toBe(false);
    expect(hasOutsideReferences(fakeDocx(rel("customXml", "../customXml/item1.xml")))).toBe(false);
  });

  it("refuses ODT images outside the file and accepts the ones inside", () => {
    const image = (href: string) => `<draw:frame><draw:image xlink:href="${href}"/></draw:frame>`;
    expect(hasOutsideReferences(fakeOdt(image("file:///etc/passwd")))).toBe(true);
    expect(hasOutsideReferences(fakeOdt(image("/etc/passwd")))).toBe(true);
    expect(hasOutsideReferences(fakeOdt(image("../../secret.png")))).toBe(true);
    expect(hasOutsideReferences(fakeOdt(image("Pictures/1.png")))).toBe(false);
    expect(hasOutsideReferences(fakeOdt(`<text:a xlink:href="https://example.com">web</text:a>`))).toBe(false);
    expect(hasOutsideReferences(fakeOdt(`<text:a xlink:href="file:///etc/passwd">x</text:a>`))).toBe(true);
  });
});

it("keeps passwords out of calibre's environment", () => {
  const env = calibreEnv({
    PATH: "/usr/bin",
    HOME: "/home/node",
    CALIBRE_CONFIG_DIRECTORY: "/tmp/calibre",
    QT_QPA_PLATFORM: "offscreen",
    SMTP_PASSWORD: "x",
    ANAQUEL_PASSWORD: "y",
    KINDLE_EMAILS: "z",
    NODE_OPTIONS: "--require /x.js",
  });
  expect(Object.keys(env).sort()).toEqual(["CALIBRE_CONFIG_DIRECTORY", "HOME", "PATH", "QT_QPA_PLATFORM"]);
});

describe("host names", () => {
  const allowed = parseHosts("books.example.com, .example.org");

  it("answers to addresses and home-network names", () => {
    for (const host of ["192.168.1.25:4321", "[::1]:4321", "localhost:4321", "solaris", "nas.local", "x.lan", "pi.home.arpa", "solaris.tail1234.ts.net"]) {
      expect(isAllowedHost(host, []), host).toBe(true);
    }
  });

  it("answers to the configured domains", () => {
    expect(isAllowedHost("books.example.com", allowed)).toBe(true);
    expect(isAllowedHost("BOOKS.example.com.:443", allowed)).toBe(true);
    expect(isAllowedHost("a.example.org", allowed)).toBe(true);
    expect(isAllowedHost("example.org", allowed)).toBe(true);
  });

  it("refuses other domains, which is what DNS rebinding needs", () => {
    expect(isAllowedHost("evil.example.net", allowed)).toBe(false);
    expect(isAllowedHost("books.example.com.evil.net", allowed)).toBe(false);
    expect(isAllowedHost("notexample.org", allowed)).toBe(false);
    expect(isAllowedHost(null, allowed)).toBe(false);
    expect(isAllowedHost("", allowed)).toBe(false);
  });
});

it("makes an address wait after too many wrong passwords", () => {
  let now = 0;
  const attempts = new Attempts(3, 1000, () => now);
  for (let i = 0; i < 3; i++) attempts.fail("a");
  expect(attempts.blocked("a")).toBe(true);
  expect(attempts.blocked("b")).toBe(false);
  now = 1001;
  expect(attempts.blocked("a")).toBe(false);
  attempts.fail("b");
  attempts.succeed("b");
  attempts.fail("b");
  attempts.fail("b");
  expect(attempts.blocked("b")).toBe(false);
});
