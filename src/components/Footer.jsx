import content, { mailto } from "../lib/content.js";
import "./Footer.css";

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

// Tall, dark footer with a green glow and faint stars, like the old site.
export default function Footer() {
  const { site } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__pitch">
          <p className="site-footer__heading">{site.footer.heading}</p>
          <p className="site-footer__sub">{site.footer.subheading}</p>
          <a className="button button--light site-footer__cta" href={mailto(site)}>
            <MailIcon />
            {site.footer.button}
          </a>
        </div>
        <div className="site-footer__bottom">
          <p className="site-footer__legal">
            {site.footer.copyright.replace("{current year}", year)}
          </p>
          <ul className="site-footer__links">
            <li><a href={site.linkedin} rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
