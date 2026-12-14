import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { readEpub } from "./epub";
import { fakeEpub } from "./testing";

describe("readEpub", () => {
  it("reads the metadata", () => {
    const meta = readEpub(
      fakeEpub(
        `<dc:title>Cien a&amp;os</dc:title>
         <dc:creator opf:file-as="García Márquez, Gabriel">Gabriel García Márquez</dc:creator>
         <dc:language>es-ES</dc:language><dc:date>1967-05-30</dc:date>
         <dc:description>&lt;p&gt;Macondo &lt;b&gt;y&lt;/b&gt; más&lt;/p&gt;</dc:description>`,
      ),
    );
    expect(meta).toMatchObject({
      title: "Cien a&os",
      authors: ["Gabriel García Márquez"],
      surname: "García Márquez",
      language: "es",
      year: 1967,
      description: "Macondo y más",
      pages: 1,
    });
  });

  it("survives missing metadata and calibre's year 101", () => {
    const meta = readEpub(fakeEpub(`<dc:date>0101-01-01T00:00:00+00:00</dc:date>`));
    expect(meta).toMatchObject({ title: "", authors: [], surname: "", year: null });
  });

  it("estimates the length from the size of the text", () => {
    expect(readEpub(fakeEpub("", "x".repeat(240_000))).pages).toBe(100);
  });

  it("rejects files that are not epubs", () => {
    expect(() => readEpub(strToU8("not a zip"))).toThrow();
    expect(() => readEpub(zipSync({ "a.txt": strToU8("a") }))).toThrow(/container/);
  });
});
