import { Link, Navigate, useParams } from "react-router";
import content from "../lib/content.js";
import usePageMeta from "../lib/usePageMeta.js";
import Blocks, { Figure } from "../components/Markdown.jsx";
import Image from "../components/Image.jsx";
import Stepper from "../components/Stepper.jsx";
import NotFound from "./NotFound.jsx";
import "./CaseStudy.css";

const studies = Object.values(content.caseStudies);

// Old URLs listed under `redirect_from` in a case study's frontmatter.
// (Vercel redirects these too; this covers the dev server and in-app links.)
const redirectFor = (slug) =>
  studies.find((s) => s.redirect_from?.some((from) => from === `/project/${slug}`));

function Hero({ study }) {
  const facts = Object.entries(study.facts ?? {});
  if (!study.hero_image && facts.length === 0) return null;
  return (
    <div className="cs-hero">
      {study.hero_image && (
        <figure className="cs-hero__figure">
          <Image src={study.hero_image} alt={study.hero_image_alt} eager />
          {study.hero_caption && <figcaption>{study.hero_caption}</figcaption>}
        </figure>
      )}
      {facts.length > 0 && (
        <dl className="cs-facts">
          {facts.map(([label, value]) => (
            <div key={label} className="cs-facts__item">
              <dt>{label}</dt>
              <dd>{String(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

// Galleries whose note asks for a stepper/carousel become a Stepper; others a grid.
function renderGallery(gallery) {
  if (/stepper|carousel/i.test(gallery.label)) {
    const name = gallery.label.split("(")[0].trim();
    return (
      <Stepper
        label={name.charAt(0).toUpperCase() + name.slice(1)}
        images={gallery.images}
      />
    );
  }
  return (
    <div className="md-gallery">
      {gallery.images.map((img) => <Figure key={img.src} {...img} />)}
    </div>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const study = content.caseStudies[slug];
  usePageMeta(
    study?.route ? `${study.title} | ${content.site.name}` : null,
    study?.meta_description,
  );

  if (!study || !study.route) {
    const target = redirectFor(slug);
    if (target) return <Navigate to={target.route} replace />;
    return <NotFound />;
  }

  // The body's "# Title" is the page title (shown from frontmatter instead).
  // Everything before the first "##" is the introduction: lede, notice, hero.
  const body = study.body.filter((t) => !(t.type === "heading" && t.depth === 1));
  const split = body.findIndex((t) => t.type === "heading" && t.depth === 2);
  const intro = split === -1 ? body : body.slice(0, split);
  const main = split === -1 ? [] : body.slice(split);
  const heroInIntro = intro.some((t) => t.type === "hero");
  const renderHero = () => <Hero study={study} />;

  return (
    <article className="cs">
      <header className="cs-head container container--content">
        <p className="cs-head__back">
          <Link to="/#case-study"><span aria-hidden="true">←</span> Back<span className="visually-hidden"> to all work</span></Link>
        </p>
        <h1 className="cs-head__title">{study.title}</h1>
        <div className="cs-head__intro cs-prose">
          <Blocks tokens={intro} renderHero={renderHero} />
        </div>
        {!heroInIntro && <Hero study={study} />}
      </header>

      <div className="cs-body cs-prose container container--content">
        <Blocks tokens={main} renderGallery={renderGallery} renderHero={renderHero} />
      </div>

      <nav className="cs-next container container--content" aria-label={study.next ? "Next case study" : "More work"}>
        {study.next ? (
          <Link to={study.next.href} className="cs-next__link">
            <span className="cs-next__label">{study.next.label.replace(/^Next:\s*/, "")}</span>
            <span className="cs-next__arrow" aria-hidden="true">→</span>
          </Link>
        ) : (
          // No `next:` in this case study's frontmatter: send people back to the index.
          <Link to="/#case-study" className="cs-next__link cs-next__link--back">
            <span className="cs-next__label">Back to all work</span>
            <span className="cs-next__arrow" aria-hidden="true">→</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
