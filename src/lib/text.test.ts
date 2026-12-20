import { describe, expect, it } from "vitest";
import { safeFileName, splitAuthors, splitTitle, surname, toPlainText } from "./text";

describe("splitTitle", () => {
  it.each([
    ["Thinking in Systems: A Primer", "Thinking in Systems", "A Primer"],
    ["La economía en una lección (Laissez Faire) (Spanish Edition)", "La economía en una lección", ""],
    ["Moby-Dick; or, The Whale", "Moby-Dick", "or, The Whale"],
    ["(Untitled)", "(Untitled)", ""],
    ["1984", "1984", ""],
  ])("%s", (title, main, subtitle) => {
    expect(splitTitle(title)).toEqual({ main, subtitle });
  });
});

it("splits several authors in one field, but not a 'Surname, Name'", () => {
  expect(splitAuthors(["Erich Gamma, Richard Helm, Ralph Johnson"])).toHaveLength(3);
  expect(splitAuthors(["A. One & B. Two; C. Three"])).toEqual(["A. One", "B. Two", "C. Three"]);
  expect(splitAuthors(["Evans, Eric"])).toEqual(["Evans, Eric"]);
});

it("finds the surname", () => {
  expect(surname("Eric Evans")).toBe("Evans");
  expect(surname("Evans, Eric")).toBe("Evans");
  expect(surname("Benito Pérez Galdós", "Pérez Galdós, Benito")).toBe("Pérez Galdós");
  expect(surname("Plato")).toBe("Plato");
});

it("strips markup from descriptions", () => {
  expect(toPlainText("<p>One</p><p>Two &amp; <em>three</em></p>")).toBe("One\n\nTwo & three");
  expect(toPlainText("&lt;script&gt;alert(1)&lt;/script&gt;ok")).toBe("alert(1)ok");
  // Removing tags once would leave "<script>" behind here.
  expect(toPlainText("<scr<b>ipt>alert(1)</scr</b>ipt>ok")).not.toMatch(/</);
  expect(toPlainText("a &lt; b")).toBe("a < b");
});

it("makes file names safe", () => {
  expect(safeFileName("../../etc/passwd")).toBe("etc passwd");
  expect(safeFileName('a"b\r\nc: d')).toBe("a b c d");
  expect(safeFileName("...")).toBe("book");
  expect(safeFileName("ñ".repeat(300))).toHaveLength(80);
});
