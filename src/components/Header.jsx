import { Link, NavLink } from "react-router";
import content, { visibleFaq } from "../lib/content.js";
import Logo from "./Logo.jsx";
import "./Header.css";

export default function Header() {
  const { site } = content;
  // Hide the FAQ link while no FAQ answers are published.
  const nav = site.nav.filter((item) => item.href !== "/#faq" || visibleFaq(site).length > 0);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-header__name">
          <Logo />
          <span className="visually-hidden">{site.name}, home</span>
        </Link>
        <nav aria-label="Main">
          <ul className="site-nav">
            {nav.map((item) => (
              <li key={item.label}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="site-nav__cv">
                    {item.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ) : item.href.includes("#") ? (
                  <Link to={item.href}>{item.label}</Link>
                ) : (
                  // NavLink marks the current page with aria-current="page"
                  <NavLink to={item.href}>{item.label}</NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
