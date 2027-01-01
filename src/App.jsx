// Scaffold only: proves routing and the content pipeline work.
// Real layout and pages come after the design direction is agreed.
import { Routes, Route, Link, useParams } from "react-router";
import content from "virtual:content";

function Home() {
  const cards = Object.values(content.caseStudies).map((c) => c.data);
  return (
    <>
      <h1>{content.site.data.name}</h1>
      <p>Scaffold is running. Content loaded from /content:</p>
      <ul>
        {cards.map((c) => (
          <li key={c.slug}>
            {c.route ? <Link to={c.route}>{c.card_title}</Link> : c.card_title}
            {c.status === "coming-soon" && " (coming soon)"}
          </li>
        ))}
      </ul>
      <p><Link to="/about">About</Link></p>
    </>
  );
}

function CaseStudy() {
  const { slug } = useParams();
  const study = content.caseStudies[slug];
  if (!study || !study.data.route) return <NotFound />;
  return (
    <>
      <h1>{study.data.title}</h1>
      <p>{study.tokens.length} Markdown blocks parsed.</p>
      <p><Link to="/">Back home</Link></p>
    </>
  );
}

function About() {
  return (
    <>
      <h1>About</h1>
      <p>{content.about.tokens.length} Markdown blocks parsed.</p>
      <p><Link to="/">Back home</Link></p>
    </>
  );
}

function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p><Link to="/">Back home</Link></p>
    </>
  );
}

export default function App() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/project/:slug" element={<CaseStudy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  );
}
