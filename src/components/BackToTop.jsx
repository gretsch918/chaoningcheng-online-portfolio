import { useEffect, useState } from "react";
import "./BackToTop.css";

// Floating "Back to top" button. Appears once you've scrolled about one screen
// down, scrolls smoothly back up (instantly with reduced motion), then moves
// keyboard focus to the top of the page so Tab carries on from there.
export default function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setShown(window.scrollY > window.innerHeight * 0.8);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // The first control after the skip link: the logo/home link in the header.
    document.querySelector(".site-header a")?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      className="back-to-top"
      data-shown={shown || undefined}
      aria-label="Back to top"
      // Hidden from keyboard and screen readers while it's not on screen.
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown || undefined}
      onClick={goTop}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
