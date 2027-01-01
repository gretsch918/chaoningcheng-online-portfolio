// Build-time content loader.
//
// Reads every Markdown file in /content, splits off the YAML frontmatter, and turns the body
// into a list of Markdown tokens. The result is exposed to the app as the virtual module
// `virtual:content`, so the browser never ships a Markdown parser — only the parsed data.
//
// Editing copy means editing the files in /content; the dev server reloads on save.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { Lexer } from "marked";
import { prepareBody, structureHome, structureSite } from "./structure.js";

const VIRTUAL_ID = "virtual:content";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

function readMarkdown(file) {
  const raw = readFileSync(file, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const data = match ? parseYaml(match[1]) ?? {} : {};
  const body = match ? match[2] : raw;
  return { data, tokens: Lexer.lex(body) };
}

function loadContent(root) {
  const dir = path.join(root, "content");
  const caseDir = path.join(dir, "case-studies");
  const caseStudies = Object.fromEntries(
    readdirSync(caseDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const { data, tokens } = readMarkdown(path.join(caseDir, f));
        return [data.slug ?? path.basename(f, ".md"), { ...data, body: prepareBody(tokens) }];
      }),
  );
  const manifest = JSON.parse(
    readFileSync(path.join(root, "assets", "asset-manifest.json"), "utf8"),
  );
  return {
    site: structureSite(readMarkdown(path.join(dir, "site.md"))),
    home: structureHome(readMarkdown(path.join(dir, "home.md"))),
    about: (({ data, tokens }) => ({ ...data, body: prepareBody(tokens) }))(
      readMarkdown(path.join(dir, "about.md")),
    ),
    caseStudies,
    // Image sizes keyed by path, so the Image component can reserve space.
    images: Object.fromEntries(
      manifest.images.map((img) => [img.path, { width: img.width, height: img.height }]),
    ),
  };
}

export default function contentPlugin() {
  let root = process.cwd();
  return {
    name: "portfolio-content",
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id !== RESOLVED_ID) return;
      const content = loadContent(root);
      return `export default ${JSON.stringify(content)};`;
    },
    configureServer(server) {
      const watched = [path.join(root, "content"), path.join(root, "assets")];
      server.watcher.add(watched);
      const reload = (file) => {
        if (!watched.some((dir) => file.startsWith(dir))) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("change", reload);
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    },
  };
}
