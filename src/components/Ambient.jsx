import "./Ambient.css";

// The soft, slowly drifting background behind the top of the home page.
// Modelled on the old Framer site: a few very large shapes in peach and grey,
// heavily blurred, drifting and turning slowly. Pure CSS; stills for reduced motion.
export default function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="ambient__shape ambient__shape--1" />
      <span className="ambient__shape ambient__shape--2" />
      <span className="ambient__shape ambient__shape--3" />
      <span className="ambient__shape ambient__shape--4" />
      <span className="ambient__shape ambient__shape--5" />
      <span className="ambient__shape ambient__shape--6" />
    </div>
  );
}
