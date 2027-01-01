import content, { mailto, SHOW_DRAFTS } from "../lib/content.js";
import usePageMeta from "../lib/usePageMeta.js";
import Blocks from "../components/Markdown.jsx";
import Image from "../components/Image.jsx";
import Draft from "../components/Draft.jsx";
import "./About.css";

function Facts({ facts }) {
  return (
    <dl className="about-facts">
      {facts.map((fact) =>
        fact.value || SHOW_DRAFTS ? (
          <div key={fact.label} className="about-facts__item">
            <dt>{fact.label}</dt>
            <dd>{fact.value ?? <Draft>Missing (TODO in about.md)</Draft>}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

export default function About() {
  const { about, site } = content;
  usePageMeta(about.title, site.meta_description);
  const [mainPhoto, secondPhoto] = about.photos ?? [];

  return (
    <div className="about">
      <header className="about-head container">
        <h1 className="about-head__title">{about.heading}</h1>
        <Facts facts={about.facts} />
      </header>

      <section className="about-intro container" aria-labelledby="about-intro-title">
        <div className="about-intro__photos">
          {mainPhoto && (
            <div className="about-intro__photo about-intro__photo--main">
              <Image src={mainPhoto.src} alt={mainPhoto.alt} eager />
            </div>
          )}
          {secondPhoto && (
            <div className="about-intro__photo about-intro__photo--second">
              <Image src={secondPhoto.src} alt={secondPhoto.alt} />
            </div>
          )}
        </div>
        <div className="about-intro__text">
          <h2 id="about-intro-title" className="about-intro__title">{about.intro.title}</h2>
          <div className="about-prose">
            <Blocks tokens={about.intro.body} />
          </div>
          <a className="button button--light" href={mailto(site)}>{about.intro.button}</a>
        </div>
      </section>

      <section className="about-offline container" aria-labelledby="about-offline-title">
        <div className="about-offline__text">
          <h2 id="about-offline-title" className="section-title">{about.offline.title}</h2>
          <div className="about-offline__passage">
            <Blocks tokens={about.offline.body} />
          </div>
          {about.offline.signature && (
            <p className="about-offline__signature">— {about.offline.signature}</p>
          )}
        </div>
        {about.life_photos?.length > 0 && (
          <div className="about-offline__photos">
            {about.life_photos.map((photo) => (
              <Image key={photo.src} src={photo.src} alt={photo.alt} />
            ))}
          </div>
        )}

        <ul className="about-now">
          {about.now.map((item) => (
            <li key={item.label} className="about-now__item">
              {item.image && (
                <div className="about-now__image">
                  <Image src={item.image.src} alt={item.image.alt} />
                </div>
              )}
              <div>
                <h3 className="about-now__label">{item.label}</h3>
                <p className="about-now__text">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
