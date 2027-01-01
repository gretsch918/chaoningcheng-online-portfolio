import { useEffect } from "react";

// Sets the page <title> and meta description from a page's frontmatter.
// (When pages are prerendered later, the same values can be written into the HTML.)
export default function usePageMeta(title, description) {
  useEffect(() => {
    if (title) document.title = title;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.append(tag);
    }
    tag.content = description ?? "";
  }, [title, description]);
}
