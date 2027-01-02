import content, { isTodo, mailto, visibleFaq } from "../lib/content.js";
import usePageMeta from "../lib/usePageMeta.js";
import Blocks from "../components/Markdown.jsx";
import Image from "../components/Image.jsx";
import Draft from "../components/Draft.jsx";
import Marquee from "../components/Marquee.jsx";
import StackedCards from "../components/StackedCards.jsx";
import Ambient from "../components/Ambient.jsx";
import "./Home.css";

function Intro() {
  const { home, site } = content;
  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro__inner container container--content">
        <div className="intro__portrait">
          <Image src={home.profile_image} alt={home.profile_image_alt} ratio="1 / 1" fit="cover" eager />
        </div>
        <h1 id="intro-title" className="intro__title">{home.heading}</h1>
        <div className="intro__body">
          <Blocks tokens={home.intro} />
        </div>
        <a className="button button--dark" href={mailto(site)}>
          <span className="button__dot" aria-hidden="true" />
          {home.button}
        </a>
      </div>
    </section>
  );
}

function Tools() {
  // Logos without a name yet still show; screen readers skip them (empty alt).
  const tools = content.site.tools.map((tool) => ({ ...tool, name: isTodo(tool.name) ? "" : tool.name }));
  return (
    <section className="tools container container--content" aria-labelledby="tools-title">
      <h2 id="tools-title" className="tools__title">I am familiar with</h2>
      <Marquee items={tools} />
    </section>
  );
}

function WorkIndex() {
  const { home, caseStudies } = content;
  const studies = home.workOrder.map((slug) => caseStudies[slug]).filter(Boolean);
  return (
    <section id="case-study" className="work container container--content" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">Work</h2>
      <StackedCards studies={studies} />
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="experience container container--content" aria-labelledby="experience-title">
      <h2 id="experience-title" className="section-title">Experience</h2>
      <ol className="experience__list">
        {content.site.experience.map((job) => (
          <li key={`${job.company}-${job.dates}`} className="experience__row">
            <h3 className="experience__role">{job.role}</h3>
            <div className="experience__where">
              <p className="experience__company">{job.company}</p>
              <p className="experience__when">
                {job.dates}, {job.location}
              </p>
            </div>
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
    <section id="faq" className="faq container container--content" aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-title">{content.home.faqHeading}</h2>
      <div className="faq__list">
        {items.map((item) => (
          <details key={item.question} className="faq__item">
            <summary>{item.question}</summary>
            <div className="faq__answer">
              {item.answer ? <Blocks tokens={item.answer} /> : <Draft>Answer missing (TODO in site.md)</Draft>}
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
      <Ambient />
      <Intro />
      <Tools />
      <WorkIndex />
      <Experience />
      <Faq />
    </>
  );
}
