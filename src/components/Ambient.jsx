import { useEffect, useRef } from "react";
import "./Ambient.css";

// The soft, moving background behind the top of the home page, rebuilt from the
// old Framer site's particle settings (tsParticles): 6 triangles, 200–700px,
// white and peach at 5–10% opacity, each orbiting the centre of the hero
// ("spin") while turning, leaving long trails, all blurred 80px. Runs at the
// display's frame rate with time-based motion so it glides; pauses when off
// screen and draws one still frame for people who prefer reduced motion.
const COUNT = 6;
const SIZE = [200, 700];             // px, as on the old site
const ORBIT = [0.18, 0.3];           // radians per second around the centre
const ROTATE = [25, 50];             // triangle rotation, degrees per second
const FILL_ALPHA = [0.05, 0.1];      // as on the old site
const TRAIL_FADE_30FPS = 0.01;       // old site: trail amount 100 = 1% fade per frame at 30fps
const FADE_EVERY = 0.1;              // fade in steps of 3% ten times a second: same as 1% at 30fps,
                                     // but big enough steps that trails clear fully (no stains)
const SCALE = 0.5;                   // canvas resolution vs. screen

const rand = ([min, max]) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

function makeParticle(w, h, i) {
  const direction = sign();
  return {
    orbit: Math.random() * Math.PI * 2,            // position around the centre
    radius: rand([0.1, 0.55]) * Math.hypot(w, h),   // distance from the centre
    orbitSpeed: rand(ORBIT) * direction,
    size: rand(SIZE),
    angle: Math.random() * Math.PI * 2,
    spin: ((rand(ROTATE) * Math.PI) / 180) * sign(),
    alpha: rand(FILL_ALPHA),
    warm: i % 2 === 1,                              // alternate white and peach
  };
}

function drawTriangle(ctx, x, y, r, angle) {
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = angle + (k * Math.PI * 2) / 3;
    k === 0 ? ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
            : ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

export default function Ambient() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(canvas);
    const warm = styles.getPropertyValue("--color-ambient-warm").trim() || "rgb(250 229 209)";
    const cool = styles.getPropertyValue("--color-ambient-cool").trim() || "#ffffff";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0, h = 0, particles = [], frame = 0, last = 0, fadeClock = 0, visible = true;
    const fadeStep = 1 - Math.pow(1 - TRAIL_FADE_30FPS, FADE_EVERY * 30);

    // The canvas is transparent (the page shows through). Shapes build up as
    // they're drawn; older marks fade out, which makes the trails.
    const step = (dt) => {
      fadeClock += dt;
      while (fadeClock >= FADE_EVERY) {
        fadeClock -= FADE_EVERY;
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = fadeStep;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
      }
      const cx = (w / 2) * SCALE, cy = (h / 2) * SCALE;
      for (const p of particles) {
        p.orbit += p.orbitSpeed * dt;
        p.angle += p.spin * dt;
        // old site: drawn 30 times a second at 5–10% opacity; same build-up at any frame rate
        ctx.globalAlpha = Math.min(1, p.alpha * dt * 30);
        ctx.fillStyle = p.warm ? warm : cool;
        drawTriangle(
          ctx,
          cx + Math.cos(p.orbit) * p.radius * SCALE,
          cy + Math.sin(p.orbit) * p.radius * SCALE,
          (p.size * SCALE) / 2,
          p.angle,
        );
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * SCALE));
      canvas.height = Math.max(1, Math.round(h * SCALE));
      if (particles.length === 0) particles = Array.from({ length: COUNT }, (_, i) => makeParticle(w, h, i));
      // Build up some trail so the first frame already looks settled.
      for (let i = 0; i < 240; i++) step(1 / 30);
    };

    const loop = (time) => {
      frame = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
      last = time;
      if (!visible || reduce.matches || dt === 0) return;
      step(dt);
    };

    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(canvas);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      io.disconnect();
    };
  }, []);

  return (
    <div className="ambient" aria-hidden="true">
      <canvas ref={canvasRef} className="ambient__canvas" />
    </div>
  );
}
