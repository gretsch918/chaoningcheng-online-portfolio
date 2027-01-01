import { SHOW_DRAFTS } from "../lib/content.js";

// A visible "this is missing" marker, shown only in development.
export default function Draft({ children }) {
  if (!SHOW_DRAFTS) return null;
  return <span className="draft-note">{children}</span>;
}
