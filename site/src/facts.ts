import { copy, type Copy } from "./copy";

export const repo = "https://github.com/IagoPorto/anaquel";
export const author = "Iago Porto";
export const authorUrl = "https://iagoporto.com";

export const commands = `git clone ${repo}.git
cd anaquel
./install.sh`;

/** Windows has no bash for install.sh, so it starts Docker Compose with the defaults. */
export const windowsCommands = `git clone ${repo}.git
cd anaquel
docker compose up -d --build`;

export const pagePath = (t: Copy) => (t.lang === "en" ? "/" : "/es/");

/** The landing page as Markdown, for language models and agents that read the web for people. */
export function markdown(t: Copy, site: URL): string {
  const url = (path: string) => new URL(path, site).href;
  const other = copy[t.lang === "en" ? "es" : "en"];
  return `# ${t.title}

> ${t.description}

${t.intro}

- ${t.lang === "en" ? "Web page" : "Página web"}: ${url(pagePath(t))}
- ${t.other.label}: ${url(`${pagePath(other)}index.md`)}
- ${t.github}: ${repo}

## ${t.tryTitle}

${t.tryText}

## ${t.realTitle}

- **${t.thick}.** ${t.thickText}
- **${t.turn}.** ${t.turnText}

## ${t.restTitle}

${t.rest.map(([title, text]) => `- **${title}.** ${text}`).join("\n")}

## ${t.installTitle}

${t.installText}

\`\`\`bash
${commands}
\`\`\`

${t.installAfter} ${t.guide}: ${repo}#readme

### ${t.pcTitle}

${t.pcText}

- ${t.pcMac}
- ${t.pcWindows}

\`\`\`powershell
${windowsCommands}
\`\`\`

${t.pcAfter}

${t.pcZip}

## ${t.creditsTitle}

${t.creditsText}

${t.credits.map(([name, href, text]) => `- **[${name}](${href}).** ${text}`).join("\n")}

---

${t.foot} ${t.by.replace("{author}", `[${author}](${authorUrl})`)}
`;
}

/** schema.org data for search engines and agents. */
export function structuredData(t: Copy, site: URL) {
  const url = (path: string) => new URL(path, site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": url("/#website"),
        url: url("/"),
        name: "Anaquel",
        inLanguage: ["en", "es"],
      },
      {
        "@type": "SoftwareApplication",
        "@id": url("/#app"),
        name: "Anaquel",
        url: url(pagePath(t)),
        description: t.description,
        inLanguage: t.lang,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: t.lang === "en" ? "Ebook library" : "Biblioteca de ebooks",
        operatingSystem: "Linux, macOS, Windows",
        softwareRequirements: "Docker",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        license: "https://opensource.org/licenses/MIT",
        image: url("/icon-512.png"),
        screenshot: url("/og.jpg"),
        featureList: t.rest.map(([title, text]) => `${title}: ${text}`),
        author: { "@type": "Person", name: author, url: authorUrl, sameAs: ["https://github.com/IagoPorto"] },
        sameAs: [repo],
      },
    ],
  };
}
