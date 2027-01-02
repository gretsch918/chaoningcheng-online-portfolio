import { Link } from "react-router";
import content from "../lib/content.js";
import usePageMeta from "../lib/usePageMeta.js";
import "./NotFound.css";

// Helps people who followed a broken or old link get back to the work.
export default function NotFound() {
  usePageMeta(`Page not found | ${content.site.name}`, content.site.meta_description);
  const studies = content.home.workOrder
    .map((slug) => content.caseStudies[slug])
    .filter((s) => s?.route && s.status !== "coming-soon");

  return (
    <div className="not-found container container--content">
      <h1 className="not-found__title">This page isn’t here</h1>
      <p className="not-found__text">
        The link may be old, or the page may have moved. These are the case studies on the site:
      </p>
      <ul className="not-found__list">
        {studies.map((s) => (
          <li key={s.slug}><Link to={s.route}>{s.card_title}</Link></li>
        ))}
      </ul>
      <p className="not-found__text">
        Or go to the <Link to="/">home page</Link> or the <Link to="/about">About</Link> page.
      </p>
    </div>
  );
}
