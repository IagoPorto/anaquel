import fs from "node:fs";
import path from "node:path";

/** The repository root at build time: the app builds from it, the landing page from site/. */
function root(): string {
  let dir = process.cwd();
  while (!fs.existsSync(path.join(dir, "LICENSE")) && path.dirname(dir) !== dir) dir = path.dirname(dir);
  return dir;
}

const fontPackages = (dir: string): string[] => {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  return Object.keys(pkg.dependencies ?? {})
    .filter((name) => name.startsWith("@fontsource"))
    .sort();
};

/**
 * The licence text served at /licenses.txt. The SIL Open Font License asks for each copy
 * of a typeface to come with its copyright notice and the licence, and the font files the
 * pages load lose the licence when they are cut down, so this page carries them.
 */
export function licensesText(): string {
  const dir = root();
  const fonts = fontPackages(dir).map((name) => {
    const text = fs.readFileSync(path.join(dir, "node_modules", name, "LICENSE"), "utf8").trim();
    const copyright = text.match(/Copyright \d{4}[^\n]*?\)/)?.[0] ?? text.split("\n")[0]!.trim();
    return { name, copyright, text };
  });
  const rule = "=".repeat(72);
  return [
    "Anaquel: licences",
    "",
    "Anaquel's own code is under the MIT License, below. It uses other free software,",
    "listed with its licences in the README (\"Built on\") and, in the Docker image, in",
    "/usr/share/doc/anaquel/NOTICE. calibre, which does the conversions, is GPL v3.",
    "",
    "The typefaces on these pages are under the SIL Open Font License 1.1:",
    ...fonts.map((f) => `- ${f.copyright} (${f.name})`),
    "",
    "Kindle is a trademark of Amazon.com, Inc. or its affiliates. Anaquel is not affiliated",
    "with or endorsed by Amazon.",
    "",
    rule,
    "Anaquel",
    rule,
    fs.readFileSync(path.join(dir, "LICENSE"), "utf8").trim(),
    ...fonts.flatMap((f) => ["", rule, f.name, rule, f.text]),
    "",
  ].join("\n");
}
