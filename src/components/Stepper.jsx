import { useState } from "react";
import Image from "./Image.jsx";
import { cleanAlt } from "../lib/content.js";
import "./Stepper.css";

// A step-by-step image viewer for a gallery that is a real sequence
// (e.g. the 16-step journey). One image at a time with its caption,
// Previous/Next buttons, arrow keys, and a list of every step to jump to.
export default function Stepper({ label, images }) {
  const [index, setIndex] = useState(0);
  // The full step list starts open beside the image on wide screens, folded on small ones.
  const [listOpen] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 60rem)").matches,
  );
  const count = images.length;
  const current = images[index];

  const go = (next) => setIndex(Math.max(0, Math.min(count - 1, next)));

  const onKeyDown = (event) => {
    if (event.target.closest("a, input, textarea")) return;
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(count - 1);
    else return;
    event.preventDefault();
  };

  const stepText = (img) => img.caption || cleanAlt(img.alt) || "Untitled step";

  return (
    <section
      className="stepper"
      aria-roledescription="step viewer"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <div className="stepper__stage">
        <figure className="stepper__figure">
          {/* key: a fresh Image per step, so a missing file only affects its own step */}
          <Image key={current.src} src={current.src} alt={current.alt} />
          <figcaption className="stepper__caption">
            <span className="stepper__count" aria-live="polite" aria-atomic="true">
              Step {index + 1} of {count}
              <span className="visually-hidden">: {stepText(current)}</span>
            </span>
            <span aria-hidden="true">{stepText(current)}</span>
          </figcaption>
        </figure>

        <div className="stepper__controls">
          <button
            type="button"
            className="button button--quiet"
            onClick={() => go(index - 1)}
            aria-disabled={index === 0}
          >
            <span aria-hidden="true">←</span> Previous
          </button>
          <div className="stepper__progress" aria-hidden="true">
            <span style={{ width: `${((index + 1) / count) * 100}%` }} />
          </div>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => go(index + 1)}
            aria-disabled={index === count - 1}
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <details className="stepper__index" open={listOpen}>
        <summary>All {count} steps</summary>
        <ol className="stepper__list">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                className="stepper__jump"
                aria-current={i === index ? "step" : undefined}
                onClick={() => go(i)}
              >
                <span className="stepper__jump-number">{String(i + 1).padStart(2, "0")}</span>
                <span>{stepText(img)}</span>
              </button>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
