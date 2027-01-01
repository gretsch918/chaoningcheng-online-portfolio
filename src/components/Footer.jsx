import content, { mailto } from "../lib/content.js";
import "./Footer.css";

export default function Footer() {
  const { site } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__pitch">
          <p className="site-footer__heading">{site.footer.heading}</p>
          <p className="site-footer__sub">{site.footer.subheading}</p>
          <a className="button button--light" href={mailto(site)}>{site.footer.button}</a>
        </div>
        <ul className="site-footer__links">
          <li><a href={site.linkedin} rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
        </ul>
        <p className="site-footer__legal">
          {site.footer.copyright.replace("{current year}", year)}
        </p>
      </div>
    </footer>
  );
}
