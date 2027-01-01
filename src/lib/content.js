// The site's content, parsed from /content at build time (see src/content/).
import content from "virtual:content";

export default content;

// Content still marked "TODO" in the Markdown files.
export const isTodo = (value) => typeof value === "string" && /^\s*TODO\b/.test(value);

// Show missing-content markers while developing, never on the live site.
export const SHOW_DRAFTS = import.meta.env.DEV;

// Alt text marked TODO isn't real alt text: on the live site treat it as empty.
export const cleanAlt = (alt) => (isTodo(alt) && !SHOW_DRAFTS ? "" : (alt ?? ""));

export const imageSize = (src) => content.images[src] ?? {};

export const mailto = (site) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.email_subject ?? "")}`;

// FAQ entries that have an answer. Unanswered ones only show while developing.
export const visibleFaq = (site) => site.faq.filter((item) => item.answer || SHOW_DRAFTS);
