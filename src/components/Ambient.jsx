import { useEffect, useRef } from "react";
import "./Ambient.css";

// The soft, moving background behind the top of the home page, rebuilt from the
// old Framer site's particle settings: 6 triangles, 200–700px, white and peach,
// each spinning on its own curving path and leaving a fading trail, all heavily
// blurred. Drawn small and scaled up (cheap blur); pauses when off screen and
// draws one still frame for people who prefer reduced motion.
const COUNT = 6;
const SIZE = [200, 700];             // px, as on the old site
const SPEED = [25, 45];              // px per second
const TURN = [0.15, 0.45];           // how fast each path curves, radians per second
const ROTATE = [20, 45];             // triangle rotation, degrees per second
const FILL_ALPHA = 0.16;             // old site: 0.05–0.1, plus trails building up
const TRAIL_FADE = 0.025;            // how quickly trails fade each frame (lower = longer smears)
const SCALE = 0.25;                  // canvas resolution vs. screen
const FPS = 30;

const rand = ([min, max]) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

function makeParticle(w, h, i) {
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    size: rand(SIZE),
    heading: Math.random() * Math.PI * 2,
    speed: rand(SPEED),
    turn: rand(TURN) * sign(),
    angle: Math.random() * Math.PI * 2,
    spin: ((rand(ROTATE) * Math.PI) / 180) * sign(),
    pulse: Math.random() * Math.PI * 2,   // slow grow/shrink phase
    pulseSpeed: rand([0.15, 0.35]),
    warm: i % 2 === 0,                     // alternate peach and white
  };
}

function drawTriangle(ctx, p, s) {
  const r = (p.size * s * (0.85 + 0.25 * Math.sin(p.pulse))) / 2;
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = p.angle + (k * Math.PI * 2) / 3;
    const px = p.x * s + Math.cos(a) * r;
    const py = p.y * s + Math.sin(a) * r;
    k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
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
    const paper = styles.getPropertyValue("--color-paper").trim() || "#f9f8f5";
    const warm = styles.getPropertyValue("--color-ambient-warm").trim() || "rgb(250 229 209)";
    const cool = styles.getPropertyValue("--color-ambient-cool").trim() || "#ffffff";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0, h = 0, particles = [], frame = 0, last = 0, visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * SCALE));
      canvas.height = Math.max(1, Math.round(h * SCALE));
      if (particles.length === 0) particles = Array.from({ length: COUNT }, (_, i) => makeParticle(w, h, i));
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Build up a few seconds of trail so the first frame already looks settled.
      for (let i = 0; i < 90; i++) step(1 / FPS);
    };

    const step = (dt) => {
      ctx.globalAlpha = TRAIL_FADE;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = FILL_ALPHA;
      for (const p of particles) {
        p.heading += p.turn * dt;
        p.x += Math.cos(p.heading) * p.speed * dt;
        p.y += Math.sin(p.heading) * p.speed * dt;
        p.angle += p.spin * dt;
        p.pulse += p.pulseSpeed * dt;
        // Leave one side, come back on the other (the old site's "out" mode).
        const m = p.size / 2;
        if (p.x < -m) p.x = w + m; else if (p.x > w + m) p.x = -m;
        if (p.y < -m) p.y = h + m; else if (p.y > h + m) p.y = -m;
        ctx.fillStyle = p.warm ? warm : cool;
        drawTriangle(ctx, p, SCALE);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time) => {
      frame = requestAnimationFrame(loop);
      if (!visible || reduce.matches) return;
      if (time - last < 1000 / FPS) return;
      const dt = Math.min(0.1, (time - last) / 1000 || 1 / FPS);
      last = time;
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
