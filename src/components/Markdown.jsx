import { Link } from "react-router";
import Image from "./Image.jsx";

// Renders the Markdown tokens prepared at build time as React elements.
// Content conventions (see CLAUDE-CODE-BRIEF.md):
//   ![alt](src "caption")        → figure with caption (no title = no caption)
//   <!-- gallery --> … <!-- /gallery --> → one gallery block
//   > *Confidentiality Notice…*  → notice, not a quote
//   <!-- comments -->            → never rendered (removed at build time)

const isInternal = (href) => href?.startsWith("/") && !href.startsWith("//");

function Inline({ tokens, text }) {
  if (!tokens) return text ?? null;
  return tokens.map((t, i) => {
    switch (t.type) {
      case "text":
        return t.tokens ? <Inline key={i} tokens={t.tokens} /> : t.text;
      case "escape":
        return t.text;
      case "strong":
        return <strong key={i}><Inline tokens={t.tokens} text={t.text} /></strong>;
      case "em":
        return <em key={i}><Inline tokens={t.tokens} text={t.text} /></em>;
      case "codespan":
        return <code key={i}>{t.text}</code>;
      case "br":
        return <br key={i} />;
      case "del":
        return <del key={i}><Inline tokens={t.tokens} text={t.text} /></del>;
      case "link":
        return isInternal(t.href) ? (
          <Link key={i} to={t.href}><Inline tokens={t.tokens} text={t.text} /></Link>
        ) : (
          <a key={i} href={t.href}><Inline tokens={t.tokens} text={t.text} /></a>
        );
      case "image":
        return <Image key={i} src={t.href} alt={t.text} />;
      default:
        return null; // inline HTML and anything unexpected is not rendered
    }
  });
}

export function Figure({ src, alt, caption, eager }) {
  return (
    <figure className="md-figure">
      <Image src={src} alt={alt} eager={eager} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const onlyImages = (tokens) =>
  tokens?.length > 0 &&
  tokens.every((t) => t.type === "image" || (t.type === "text" && !t.text.trim()));

const isNotice = (t) => /^\s*\*?Confidentiality Notice/i.test(t.tokens?.[0]?.text ?? "");

function Block({ token: t, headingOffset, renderGallery, renderHero }) {
  switch (t.type) {
    case "heading": {
      // `level` is set when the written depth would skip a level (see structure.js).
      const Tag = `h${Math.min(6, (t.level ?? t.depth) + headingOffset)}`;
      return <Tag className={`md-h${t.depth}`}><Inline tokens={t.tokens} text={t.text} /></Tag>;
    }
    case "paragraph":
      if (onlyImages(t.tokens)) {
        const images = t.tokens.filter((x) => x.type === "image");
        const figures = images.map((img, i) => (
          <Figure key={i} src={img.href} alt={img.text} caption={img.title} />
        ));
        return images.length > 1 ? <div className="md-figure-group">{figures}</div> : figures;
      }
      return <p><Inline tokens={t.tokens} text={t.text} /></p>;
    case "list": {
      const Tag = t.ordered ? "ol" : "ul";
      return (
        <Tag start={t.ordered && t.start !== 1 ? t.start : undefined}>
          {t.items.map((item, i) => (
            <li key={i}>
              {item.tokens.map((child, j) =>
                child.type === "text" ? (
                  <Inline key={j} tokens={child.tokens} text={child.text} />
                ) : (
                  <Block key={j} token={child} headingOffset={headingOffset} renderGallery={renderGallery} />
                ),
              )}
            </li>
          ))}
        </Tag>
      );
    }
    case "blockquote":
      if (isNotice(t)) {
        return (
          <aside className="md-notice" aria-label="Confidentiality notice">
            <Blocks tokens={t.tokens} headingOffset={headingOffset} />
          </aside>
        );
      }
      return (
        <blockquote className="md-quote">
          <Blocks tokens={t.tokens} headingOffset={headingOffset} />
        </blockquote>
      );
    case "table":
      return (
        <div className="md-table">
          <table>
            <thead>
              <tr>{t.header.map((cell, i) => <th key={i} scope="col"><Inline tokens={cell} /></th>)}</tr>
            </thead>
            <tbody>
              {t.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}><Inline tokens={cell} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "gallery":
      return renderGallery ? (
        renderGallery(t)
      ) : (
        <div className="md-gallery">
          {t.images.map((img, i) => <Figure key={i} {...img} />)}
        </div>
      );
    case "steps":
      // A real sequence (e.g. Learn → Make → Check): numbered and connected.
      return (
        <ol className="md-steps">
          {t.items.map((item, i) => (
            <li key={i} className="md-steps__item">
              <span className="md-steps__label">{item.label}</span>
              <p><Inline tokens={item.tokens} /></p>
            </li>
          ))}
        </ol>
      );
    case "lessons":
      // A set of points with no order: a grid, no numbers.
      return (
        <ul className="md-lessons">
          {t.items.map((item, i) => (
            <li key={i} className="md-lessons__item">
              <h3 className="md-lessons__title">{item.title}</h3>
              <p><Inline tokens={item.tokens} /></p>
            </li>
          ))}
        </ul>
      );
    case "hero":
      return renderHero ? renderHero() : null;
    case "hr":
      return <hr />;
    case "code":
      return <pre><code>{t.text}</code></pre>;
    default:
      return null;
  }
}

// renderGallery / renderHero let a page decide how those blocks look.
export default function Blocks({ tokens, headingOffset = 0, renderGallery, renderHero }) {
  return tokens.map((t, i) => (
    <Block
      key={i}
      token={t}
      headingOffset={headingOffset}
      renderGallery={renderGallery}
      renderHero={renderHero}
    />
  ));
}
