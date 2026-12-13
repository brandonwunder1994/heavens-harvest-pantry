/**
 * Soft snow over the top picture through Christmas Day. Every flake's place,
 * size, speed and drift is fixed, so the server and the browser draw the same
 * snowfall. Pure CSS, ignores the mouse, and stops for anyone who has motion
 * turned off.
 */
const FLAKES = Array.from({ length: 42 }, (_, i) => ({
  left: (i * 47.3) % 100,
  size: 5 + ((i * 7) % 6),
  dur: 9 + ((i * 3.7) % 8),
  delay: -((i * 1.9) % 16),
  drift: ((i % 5) - 2) * 18,
  phone: i % 2 === 0,
}));

export function Snow() {
  return (
    <div aria-hidden="true" className="snowfall">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={f.phone ? "flake" : "flake flake-wide"}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
