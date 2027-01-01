import { Link } from "react-router";
import content, { isTodo, mailto, SHOW_DRAFTS, visibleFaq } from "../lib/content.js";
import usePageMeta from "../lib/usePageMeta.js";
import Blocks from "../components/Markdown.jsx";
import Image from "../components/Image.jsx";
import Draft from "../components/Draft.jsx";
import "./Home.css";

function Intro() {
  const { home, site } = content;
  return (
    <section className="intro container" aria-labelledby="intro-title">
      <div className="intro__text">
        <h1 id="intro-title" className="intro__title">{home.heading}</h1>
        <div className="intro__body">
          <Blocks tokens={home.intro} />
        </div>
        <a className="button button--light" href={mailto(site)}>{home.button}</a>
      </div>
      <div className="intro__portrait">
        <Image src={home.profile_image} alt={home.profile_image_alt} ratio="1 / 1" fit="cover" eager />
      </div>
    </section>
  );
}

function Tools() {
  // Unnamed tools only show (as a marker) while developing.
  const tools = content.site.tools.filter((tool) => !isTodo(tool.name) || SHOW_DRAFTS);
  return (
    <section className="tools container" aria-labelledby="tools-title">
      <h2 id="tools-title" className="tools__title">I am familiar with</h2>
      <ul className="tools__list">
        {tools.map((tool) =>
          isTodo(tool.name) ? (
            <li key={tool.logo} className="tools__item">
              <Draft>Unnamed tool ({tool.logo.split("/").pop()})</Draft>
            </li>
          ) : (
            <li key={tool.logo} className="tools__item">
              <span className="tools__logo">
                <Image src={tool.logo} alt="" />
              </span>
              {tool.name}
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

function WorkIndex() {
  const { home, caseStudies } = content;
  const studies = home.workOrder.map((slug) => caseStudies[slug]).filter(Boolean);

  return (
    <section id="case-study" className="work container" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">Work</h2>
      <ol className="work__list">
        {studies.map((study, i) => {
          const live = study.route && study.status !== "coming-soon";
          return (
            <li key={study.slug} className={`work__row${live ? "" : " work__row--soon"}`}>
              <span className="work__number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="work__text">
                <h3 className="work__title">
                  {live ? <Link to={study.route}>{study.card_title}</Link> : study.card_title}
                </h3>
                {live && study.card_summary && (
                  <p className="work__summary">{study.card_summary}</p>
                )}
                <p className="work__meta">
                  {live ? (
                    <span className="work__cta" aria-hidden="true">{study.card_cta} →</span>
                  ) : (
                    <span className="work__status">
                      {[study.card_tag, "Coming soon"].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </p>
              </div>
              <div className="work__image">
                <Image src={study.card_image} alt={study.card_image_alt} ratio="4 / 3" fit="cover" />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="experience container" aria-labelledby="experience-title">
      <h2 id="experience-title" className="section-title">Experience</h2>
      <ol className="experience__list">
        {content.site.experience.map((job) => (
          <li key={`${job.company}-${job.dates}`} className="experience__row">
            <span className="experience__dates">{job.dates}</span>
            <span className="experience__role">{job.role}</span>
            <span className="experience__company">
              {job.company}, {job.location}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq() {
  const items = visibleFaq(content.site);
  if (items.length === 0) return null;
  return (
    <section id="faq" className="faq container" aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-title">{content.home.faqHeading}</h2>
      <div className="faq__list">
        {items.map((item) => (
          <details key={item.question} className="faq__item">
            <summary>{item.question}</summary>
            <div className="faq__answer">
              {item.answer ? <p>{item.answer}</p> : <Draft>Answer missing (TODO in site.md)</Draft>}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta(content.home.title, content.site.meta_description);
  return (
    <>
      <Intro />
      <Tools />
      <WorkIndex />
      <Experience />
      <Faq />
    </>
  );
}
