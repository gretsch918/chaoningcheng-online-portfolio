import { useEffect, useRef, useState } from "react";
import "./Marquee.css";

// An auto-scrolling row of tool logos (like the old site's ticker): moves left,
// slows to half speed on hover, fades at both edges. The Pause button (WCAG 2.2.2)
// stops it; with reduced motion it doesn't move at all and just shows the logos.
const SPEED = 20; // pixels per second, as on the old site

export default function Marquee({ items }) {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);

  // Duration depends on how wide one set of logos is, so the speed stays constant.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const width = track.firstElementChild?.getBoundingClientRect().width ?? 0;
      if (width) track.style.setProperty("--marquee-duration", `${width / SPEED}s`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const setRate = (rate) => {
    trackRef.current?.getAnimations().forEach((a) => (a.playbackRate = rate));
  };

  // Each half of the loop repeats the logos so it's always wider than the
  // viewport; only the very first copy is announced to screen readers.
  const REPEATS = 3;
  const list = (hidden) => (
    <ul className="marquee__list" aria-hidden={hidden || undefined}>
      {Array.from({ length: REPEATS }, (_, copy) => items.map((tool) => (
        <li key={`${copy}-${tool.logo}`} className="marquee__item" aria-hidden={(!hidden && copy > 0) || undefined}>
          <img
            src={tool.logo}
            alt={hidden || copy > 0 ? "" : tool.name}
            className="marquee__logo"
            loading="eager"
            decoding="async"
            onError={(e) => (e.currentTarget.closest("li").hidden = true)}
          />
        </li>
      )))}
    </ul>
  );

  return (
    <div className="marquee" data-paused={paused || undefined}>
      <div
        className="marquee__viewport"
        onMouseEnter={() => setRate(0.5)}
        onMouseLeave={() => setRate(1)}
      >
        <div className="marquee__track" ref={trackRef}>
          {list(false)}
          {list(true)}
        </div>
      </div>
      <button
        type="button"
        className="marquee__toggle"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? "Play logos" : "Pause logos"}
      </button>
    </div>
  );
}
