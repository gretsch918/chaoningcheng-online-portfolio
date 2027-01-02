import { useEffect, useRef } from "react";
import { Link } from "react-router";
import Image from "./Image.jsx";
import "./StackedCards.css";

// Project cards that stack as you scroll, like the old Framer site: each card
// sticks a little lower than the one before, and the cards underneath shrink
// slightly (5% per card on top of them). Colours are the old site's.
const PALETTE = [
  { bg: "rgb(223 239 215)", glow: "rgb(130 201 94)" },
  { bg: "rgb(250 229 209)", glow: "rgb(212 135 64)" },
  { bg: "rgb(231 224 235)", glow: "rgb(186 138 214)" },
  { bg: "rgb(209 234 250)", glow: "rgb(15 100 153)" },
  { bg: "rgb(250 209 209)", glow: "rgb(213 42 42)" },
];

function useStackScale(listRef) {
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const cards = [...list.children];
      // Which cards are currently stuck at their sticky position?
      const stuck = cards.map((card) => {
        const top = parseFloat(getComputedStyle(card).top);
        return getComputedStyle(card).position === "sticky" &&
          card.getBoundingClientRect().top <= top + 1;
      });
      cards.forEach((card, i) => {
        const depth = reduce.matches ? 0 : stuck.slice(i + 1).filter(Boolean).length;
        card.style.setProperty("--stack-scale", String(1 - 0.05 * depth));
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [listRef]);
}

export default function StackedCards({ studies }) {
  const listRef = useRef(null);
  useStackScale(listRef);

  return (
    <ol className="stack" ref={listRef}>
      {studies.map((study, i) => {
        const live = study.route && study.status !== "coming-soon";
        const colours = PALETTE[i % PALETTE.length];
        return (
          <li
            key={study.slug}
            className={`stack__card${live ? "" : " stack__card--soon"}`}
            style={{ "--card-bg": colours.bg, "--card-glow": colours.glow, "--card-index": i }}
          >
            <div className="stack__surface">
              <span className="stack__glow" aria-hidden="true" />
              <div className="stack__text">
                {study.card_logo && (
                  <img className="stack__logo" src={study.card_logo} alt={study.card_logo_alt ?? ""} />
                )}
                <h3 className="stack__title">{study.card_title}</h3>
                {live && study.card_summary && <p className="stack__summary">{study.card_summary}</p>}
                {live ? (
                  <Link className="stack__cta" to={study.route}>
                    {study.card_cta}
                    <span className="visually-hidden">: {study.card_title}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <p className="stack__status">
                    {[study.card_tag, "Coming soon"].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <div className="stack__image">
                <Image src={study.card_image} alt={study.card_image_alt} ratio="4 / 3" fit="cover" />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
