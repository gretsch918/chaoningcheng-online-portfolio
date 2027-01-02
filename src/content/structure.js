// Turns the Markdown tokens from /content into the shapes the pages use.
// Runs at build time only (imported by vite-plugin-content.js), never in the browser.
//
// The content files mix page copy with a few plain-text conventions, for example
// "Button: Get in Touch (mailto)" or a table of tools. Those are read here, so the
// React components get tidy data and never have to know about Markdown.

export const isTodo = (value) => typeof value === "string" && /^\s*TODO\b/.test(value);

const isComment = (t) => t.type === "html" && /^\s*<!--[\s\S]*-->\s*$/.test(t.raw);

// Drop fields the browser doesn't need (raw source, duplicate text) to keep the bundle small.
function slim(tokens) {
  return tokens
    .filter((t) => t.type !== "space" && !isComment(t))
    .map((t) => {
      if (t.type === "gallery" || t.type === "hero") return t; // already in final shape
      const out = { type: t.type };
      for (const key of ["depth", "text", "href", "title", "ordered", "start", "lang"]) {
        if (t[key] !== undefined && t[key] !== null && t[key] !== "") out[key] = t[key];
      }
      if (t.tokens) out.tokens = slim(t.tokens);
      if (t.items) out.items = t.items.map((item) => ({ tokens: slim(item.tokens) }));
      if (t.type === "table") {
        out.header = t.header.map((cell) => slim(cell.tokens));
        out.rows = t.rows.map((row) => row.map((cell) => slim(cell.tokens)));
      }
      // Text tokens that only hold plain text don't need nested tokens.
      if (t.type === "text" && out.tokens?.length === 1 && out.tokens[0].type === "text") {
        delete out.tokens;
      }
      return out;
    });
}

// Groups `<!-- gallery: … -->` … `<!-- /gallery -->` into one gallery block holding its images.
function groupGalleries(tokens) {
  const out = [];
  let gallery = null;
  for (const t of tokens) {
    const open = t.type === "html" && t.raw.match(/<!--\s*gallery:\s*([\s\S]*?)-->/);
    const close = t.type === "html" && /<!--\s*\/gallery\s*-->/.test(t.raw);
    if (open) {
      gallery = { type: "gallery", label: open[1].trim(), images: [] };
      continue;
    }
    if (close && gallery) {
      out.push(gallery);
      gallery = null;
      continue;
    }
    if (gallery) {
      const images = (t.tokens ?? []).filter((x) => x.type === "image");
      gallery.images.push(
        ...images.map((img) => ({ src: img.href, alt: img.text, caption: img.title || null })),
      );
      continue;
    }
    out.push(t);
  }
  if (gallery) out.push(gallery); // unclosed gallery: keep the images rather than lose them
  return out;
}

// `<!-- hero image + facts grid render here -->` marks where a case study's hero goes.
function markHero(tokens) {
  return tokens.map((t) =>
    t.type === "html" && /<!--\s*hero image/i.test(t.raw) ? { type: "hero" } : t,
  );
}

// Groups runs of paragraphs that share a writing pattern:
//   "**Learn** — text"        → steps   (a real sequence: Learn / Make / Check)
//   "**Title**⏎ text"          → lessons (a set of points, no order)
function groupPatterns(tokens) {
  const kind = (t) => {
    if (t.type !== "paragraph" || t.tokens?.[0]?.type !== "strong") return null;
    const next = t.tokens[1];
    if (next?.type === "text" && /^\s*[—–]\s/.test(next.text)) return "steps";
    if (next?.type === "text" && next.text.startsWith("\n")) return "lessons";
    return null;
  };
  // The rest of the paragraph after the bold lead-in, without the joining dash or line break.
  const rest = (t, pattern) => {
    const [, first, ...others] = t.tokens;
    const text = first.text.replace(pattern, "");
    return [{ ...first, text, tokens: undefined }, ...others].filter((x) => x.text !== "");
  };

  const out = [];
  for (const t of tokens) {
    const k = kind(t);
    if (!k) {
      out.push(t);
      continue;
    }
    const item =
      k === "steps"
        ? { label: t.tokens[0].text, tokens: rest(t, /^\s*[—–]\s*/) }
        : { title: t.tokens[0].text, tokens: rest(t, /^\n/) };
    const last = out.at(-1);
    if (last?.type === k) last.items.push(item);
    else out.push({ type: k, items: [item] });
  }
  return out;
}

// Heading levels must not skip (h1 → h3) for screen-reader navigation.
// Keep the written depth for styling, and add a corrected `level` for the HTML tag.
function normalizeHeadings(tokens) {
  const stack = [];
  return tokens.map((t) => {
    if (t.type !== "heading") return t;
    while (stack.length && stack.at(-1) >= t.depth) stack.pop();
    stack.push(t.depth);
    return stack.length === t.depth ? t : { ...t, level: stack.length };
  });
}

export function prepareBody(tokens) {
  return normalizeHeadings(groupPatterns(slim(markHero(groupGalleries(tokens)))));
}

// Splits a token list into sections keyed by heading text.
function sections(tokens, depth) {
  const map = {};
  let current = null;
  for (const t of tokens) {
    if (t.type === "heading" && t.depth <= depth) {
      current = t.depth === depth ? (map[t.text.trim()] = []) : null;
      continue;
    }
    if (current) current.push(t);
  }
  return map;
}

const findSection = (map, prefix) =>
  Object.entries(map).find(([title]) => title.startsWith(prefix))?.[1] ?? [];

const plain = (t) => t.text.replace(/\*\*/g, "").trim();

// Reads "Key: value" lines from paragraphs, e.g. "Heading: AI Adoption Strategist".
function keyValues(tokens) {
  const out = {};
  for (const t of tokens) {
    if (t.type !== "paragraph") continue;
    for (const line of t.text.split("\n")) {
      const match = line.match(/^([A-Za-z][A-Za-z /]*):\s*(.*)$/);
      if (match) out[match[1].trim().toLowerCase()] = match[2].trim();
    }
  }
  return out;
}

function tableRows(tokens) {
  const table = tokens.find((t) => t.type === "table");
  if (!table) return [];
  const keys = table.header.map((cell) => cell.text.trim().toLowerCase());
  return table.rows.map((row) =>
    Object.fromEntries(row.map((cell, i) => [keys[i], cell.text.trim()])),
  );
}

// Button text is written like "Get in Touch (mailto with email_subject)": keep the label only.
const buttonLabel = (value) => value?.replace(/\s*\(.*\)\s*$/, "").trim() ?? null;

export function structureSite({ data, tokens }) {
  const map = sections(tokens, 2);

  const nav = (findSection(map, "Navigation").find((t) => t.type === "list")?.items ?? []).map(
    (item) => {
      const [label, target] = item.text.split("→").map((s) => s.trim());
      const isCv = target.includes("cv_url");
      return { label, href: isCv ? data.cv_url : target, external: isCv };
    },
  );

  const footer = keyValues(findSection(map, "Footer"));

  const experience = tableRows(findSection(map, "Experience"));

  const tools = tableRows(findSection(map, "Tools")).map((row) => ({
    name: row.tool,
    logo: row["logo file"],
  }));

  const faq = (findSection(map, "FAQ").find((t) => t.type === "list")?.items ?? []).map((item) => {
    const [question, ...rest] = item.text.split("\n");
    const answer = rest.join("\n").replace(/^\s*Answer:\s*/, "").trim();
    if (!answer || isTodo(answer)) return { question: question.trim(), answer: null };
    // Paragraphs are separated by a blank line; each keeps its inline Markdown (*italics*).
    const paragraphs = answer
      .split(/\n\s*\n/)
      .map((text) => ({ type: "paragraph", text: text.replace(/\s*\n\s*/g, " ").trim() }))
      .filter((p) => p.text);
    return { question: question.trim(), answer: paragraphs };
  });

  return {
    ...data,
    nav,
    footer: {
      heading: footer.heading,
      subheading: footer.subheading,
      button: buttonLabel(footer.button),
      copyright: footer.copyright, // "{current year}" is filled in by the page
    },
    experience,
    tools,
    faq,
  };
}

export function structureHome({ data, tokens }) {
  const firstH2 = tokens.findIndex((t) => t.type === "heading" && t.depth === 2);
  const intro = tokens.slice(0, firstH2 === -1 ? undefined : firstH2);
  const heading = intro.find((t) => t.type === "heading" && t.depth === 1);
  const kv = keyValues(intro);
  const body = intro.filter(
    (t) => t !== heading && !(t.type === "paragraph" && /^Button:/m.test(t.text)),
  );

  const map = sections(tokens, 2);
  const work = findSection(map, "Work");
  const order = (work.find((t) => t.type === "list")?.items ?? []).map((item) =>
    item.text.split(/\s/)[0].trim(),
  );
  const faqHeading = keyValues(findSection(map, "FAQ")).heading;

  return {
    ...data,
    heading: heading ? plain(heading) : null,
    intro: slim(body),
    button: buttonLabel(kv.button),
    workOrder: order,
    faqHeading,
  };
}

// about.md: a page heading, "Location/Since" facts, an intro section, an "Offline"
// section with a signature line, and "Now listening / Now reading" items.
export function structureAbout({ data, tokens }) {
  const heading = tokens.find((t) => t.type === "heading" && t.depth === 1);
  const beforeFirstH2 = tokens.slice(0, tokens.findIndex((t) => t.type === "heading" && t.depth === 2));
  const facts = Object.entries(keyValues(beforeFirstH2)).map(([key, value]) => ({
    label: key.charAt(0).toUpperCase() + key.slice(1),
    value: isTodo(value) ? null : value,
  }));

  const h2 = sections(tokens, 2);
  const introTitle = Object.keys(h2)[0];
  const introTokens = h2[introTitle] ?? [];
  const isButton = (t) => t.type === "paragraph" && /^Button:/m.test(t.text);

  const offlineTitle = Object.keys(h2).find((title) => title.startsWith("Offline"));
  const offlineAll = h2[offlineTitle] ?? [];
  const firstH3 = offlineAll.findIndex((t) => t.type === "heading");
  const offlineBody = offlineAll.slice(0, firstH3 === -1 ? undefined : firstH3);
  const isSignature = (t) => t.type === "paragraph" && /^\s*[—–-]\s/.test(t.text);
  const signature = offlineBody.find(isSignature);

  // "### Now reading" followed by "Title, by Author" and "Image: path (alt: text)".
  const now = Object.entries(sections(offlineAll, 3)).map(([label, body]) => {
    const para = body.find((t) => t.type === "paragraph");
    const lines = para?.text.split("\n") ?? [];
    const imageLine = lines.find((line) => line.startsWith("Image:"));
    const image = imageLine?.match(/^Image:\s*(\S+)(?:\s*\(alt:\s*(.*)\))?/);
    const text = lines.filter((line) => line !== imageLine).join(" ").trim();
    // "Title, by Author" or "Title by Author": split at the last " by ".
    const split = text.match(/^(.*?),?\s+by\s+([^,]+)$/);
    return {
      label,
      text,
      title: split ? split[1] : text,
      author: split ? split[2] : null,
      image: image ? { src: image[1], alt: image[2] ?? "" } : null,
    };
  });

  return {
    ...data,
    heading: heading ? plain(heading) : null,
    facts,
    intro: {
      title: introTitle,
      body: slim(introTokens.filter((t) => !isButton(t))),
      button: buttonLabel(keyValues(introTokens.filter(isButton)).button),
    },
    offline: {
      title: offlineTitle,
      body: slim(offlineBody.filter((t) => t !== signature)),
      signature: signature?.text.replace(/^\s*[—–-]\s*/, "").trim() ?? null,
    },
    now,
  };
}
