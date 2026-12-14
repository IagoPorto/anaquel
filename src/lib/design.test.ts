import { describe, expect, it } from "vitest";
import { designBook, PALETTES } from "./design";

const book = (title: string, pages = 300, language = "en") => ({
  title,
  authors: ["Ana Pérez"],
  surname: "Pérez",
  language,
  pages,
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe("designBook", () => {
  it("always gives the same book the same binding", () => {
    expect(designBook(book("Walden"))).toEqual(designBook(book("Walden")));
    expect(designBook(book("Walden"))).not.toEqual(designBook(book("Dracula")));
  });

  it("makes longer books thicker, within limits", () => {
    const widths = [1, 100, 400, 800, 5000].map((p) => designBook(book("Walden", p)).width);
    expect(widths).toEqual([...widths].sort((a, b) => a - b));
    expect(widths[0]).toBeGreaterThanOrEqual(24);
    expect(widths.at(-1)).toBeLessThanOrEqual(68);
  });

  it("turns the spine the way each language prints it", () => {
    expect(designBook(book("Niebla", 200, "es")).upward).toBe(true);
    expect(designBook(book("Dracula", 200, "en")).upward).toBe(false);
  });

  it("gives usable sizes to any title", () => {
    for (const title of ["I", "Supercalifragilisticexpialidocious", "Word ".repeat(60), "戦争と平和", ""]) {
      const d = designBook(book(title));
      for (const size of [d.spineSize, d.authorSize, d.coverSize]) {
        expect(size).toBeGreaterThan(6);
        expect(size).toBeLessThanOrEqual(30);
      }
    }
  });

  it("draws covers with few, valid paths", () => {
    for (let i = 0; i < 200; i++) {
      const { art } = designBook(book(`Book ${i}`));
      expect(art.shapes.length).toBeLessThanOrEqual(4);
      for (const s of art.shapes) expect(s.d).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

it.each(PALETTES)("palette $name is readable", ({ cloth, ink }) => {
  const [light, dark] = [luminance(cloth), luminance(ink)].sort((a, b) => b - a) as [number, number];
  expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
});
