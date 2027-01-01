import { Routes, Route, Link } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";

// Placeholder until the About, case study and 404 pages are built.
function Placeholder({ title }) {
  return (
    <div className="container" style={{ paddingBlock: "var(--space-16)" }}>
      <h1 style={{ fontSize: "var(--text-headline-l)" }}>{title}</h1>
      <p style={{ marginTop: "var(--space-4)" }}>
        Coming next. <Link to="/">Back to the work</Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/project/:slug" element={<Placeholder title="Case study" />} />
        <Route path="*" element={<Placeholder title="Page not found" />} />
      </Routes>
    </Layout>
  );
}
