/**
 * The nativity, drawn as a silhouette under the star: the stable, Mary
 * kneeling, Joseph with his staff, a sheep, and the Child in the manger
 * holding the only light in the scene. Pure SVG, no images to load.
 */
export function Nativity({ className = "" }: { className?: string }) {
  const shade = "#070b1c";
  return (
    <svg viewBox="0 -12 600 372" className={className} role="img" aria-label="Baby Jesus in the manger with Mary and Joseph, under the star of Bethlehem">
      <defs>
        <radialGradient id="nv-glow" cx="300" cy="268" r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe7a8" stopOpacity="0.95" />
          <stop offset="0.22" stopColor="#f2c66d" stopOpacity="0.6" />
          <stop offset="0.6" stopColor="#c9a06a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c9a06a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nv-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff3cf" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="nv-star" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#fff1c2" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f2c66d" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the light from the manger */}
      <g className="nv-in-glow">
        <circle cx="300" cy="268" r="190" fill="url(#nv-glow)" className="nv-breathe" />
      </g>

      {/* the star, its turning rays, and the beam it sends down */}
      <g className="nv-in-beam">
        <polygon points="300,52 252,300 348,300" fill="url(#nv-beam)" className="nv-shimmer" />
        {SPARKS.map((k, i) => (
          <circle
            key={i}
            cx={k.x}
            cy="70"
            r={k.r}
            fill="#fff3cf"
            className="nv-spark"
            style={{ animationDelay: `${k.delay}s`, animationDuration: `${k.dur}s` }}
          />
        ))}
      </g>
      <g className="nv-in-star">
      <g className="nv-rays" opacity="0.4">
        {Array.from({ length: 12 }, (_, i) => (
          <polygon key={i} points="300,40 297,-10 303,-10" fill="#fff1c2" opacity={i % 2 ? 0.35 : 0.7} transform={`rotate(${i * 30} 300 40)`} />
        ))}
      </g>
      <g className="nv-star">
        <circle cx="300" cy="40" r="34" fill="url(#nv-star)" />
        <path
          d="M300 4 L305 33 L330 22 L309 39 L336 40 L309 43 L326 60 L304 48 L300 78 L296 48 L274 60 L291 43 L264 40 L291 39 L270 22 L295 33 Z"
          fill="#fff8e1"
        />
      </g>
      </g>

      {/* the stable */}
      <g fill={shade}>
        <polygon points="104,190 300,96 496,190 486,202 300,113 114,202" />
        <rect x="146" y="168" width="10" height="164" />
        <rect x="444" y="168" width="10" height="164" />
        <rect x="294" y="104" width="12" height="18" />
        {/* thatch fringe */}
        <path d="M114 202 l8 10 l6 -8 l7 11 l6 -9 l7 10 l6 -9 l7 9 l6 -8 L168 196 Z" />
        <path d="M486 202 l-8 10 l-6 -8 l-7 11 l-6 -9 l-7 10 l-6 -9 l-7 9 l-6 -8 L432 196 Z" />
      </g>

      {/* the ground */}
      <path d="M0 336 Q150 322 300 330 T600 332 L600 360 L0 360 Z" fill={shade} />

      {/* Mary, kneeling */}
      <g fill={shade}>
        <path d="M206 236 Q206 214 226 212 Q244 214 244 234 Q246 246 252 262 L262 300 Q266 318 256 330 L188 332 Q178 322 190 300 Q198 282 202 262 Q204 248 206 236 Z" />
        <path d="M240 258 Q256 262 268 270 L266 276 Q252 270 238 268 Z" />
      </g>

      {/* Joseph, standing with his staff */}
      <g fill={shade}>
        <path d="M362 196 Q364 180 378 178 Q392 180 394 196 Q396 206 392 214 L404 330 L346 330 L360 214 Q358 206 362 196 Z" />
        <path d="M410 332 L410 186 Q410 170 422 170 Q434 170 434 184" fill="none" stroke={shade} strokeWidth="5" strokeLinecap="round" />
        <path d="M394 232 L412 228 L412 236 L396 242 Z" />
      </g>

      {/* the manger, the hay, and the Child */}
      <g>
        <path d="M266 296 L262 324 M334 296 L338 324 M276 296 L320 326 M324 296 L280 326" stroke={shade} strokeWidth="5" strokeLinecap="round" />
        <path d="M258 274 L342 274 L332 298 L268 298 Z" fill={shade} />
        <path d="M262 274 l6 -8 l4 7 l6 -9 l5 8 l6 -7 l5 8 l7 -8 l5 8 l6 -8 l5 7 l6 -8 l5 8 l6 -7 l4 9 Z" fill="#b98d45" />
        <g className="nv-in-halo">
          <circle cx="281" cy="262" r="17" fill="#fff3cf" opacity="0.5" className="nv-breathe" />
          <circle cx="281" cy="262" r="12" fill="none" stroke="#f2c66d" strokeWidth="1.6" className="nv-halo" />
        </g>
        <ellipse cx="304" cy="266" rx="24" ry="8.5" fill="#f8f1df" />
        <circle cx="281" cy="262" r="7" fill="#f8f1df" />
      </g>

      {/* a sheep keeping watch */}
      <g fill={shade}>
        <ellipse cx="80" cy="318" rx="28" ry="15" />
        <g className="nv-graze">
          <ellipse cx="50" cy="310" rx="10" ry="7.5" transform="rotate(-18 50 310)" />
        </g>
        <rect x="64" y="324" width="5" height="12" />
        <rect x="92" y="324" width="5" height="12" />
        <ellipse cx="528" cy="326" rx="22" ry="11" />
        <ellipse cx="552" cy="320" rx="8" ry="6" />
      </g>
    </svg>
  );
}

/** Gold sparks drifting down the beam into the manger. */
const SPARKS = Array.from({ length: 14 }, (_, i) => ({
  x: 292 + ((i * 37) % 17),
  r: i % 4 === 0 ? 2.2 : 1.4,
  delay: (i * 0.53) % 6,
  dur: 3.6 + ((i * 0.7) % 2.4),
}));

/** A sprig of holly for the corners. */
export function Holly({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <g fill="#2f5a34" stroke="#1d3a22" strokeWidth="1.2">
        <path d="M60 44 C48 30 34 34 18 22 C22 30 14 34 20 40 C12 42 14 50 8 54 C26 56 40 58 60 44 Z" />
        <path d="M60 44 C72 30 86 34 102 22 C98 30 106 34 100 40 C108 42 106 50 112 54 C94 56 80 58 60 44 Z" />
      </g>
      <path d="M22 36 Q40 40 58 44 M98 36 Q80 40 62 44" stroke="#1d3a22" strokeWidth="1.2" fill="none" />
      <circle cx="54" cy="48" r="7" fill="#b3262b" />
      <circle cx="66" cy="48" r="7" fill="#c3312f" />
      <circle cx="60" cy="58" r="7" fill="#a51f26" />
      <circle cx="52" cy="46" r="2" fill="#ffffff" opacity="0.6" />
      <circle cx="64" cy="46" r="2" fill="#ffffff" opacity="0.6" />
      <circle cx="58" cy="56" r="2" fill="#ffffff" opacity="0.6" />
    </svg>
  );
}

/** Scattered stars, fixed so the server and the browser draw the same sky. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const x = (i * 137.508) % 100;
  const y = ((i * 61.8) % 100) * 0.78;
  const r = i % 7 === 0 ? 1.8 : i % 3 === 0 ? 1.2 : 0.8;
  const delay = (i * 0.37) % 4;
  return { x, y, r, delay };
});

export function StarField() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={`${s.x}%`}
          cy={`${s.y}%`}
          r={s.r}
          fill="#fff8e1"
          className="nv-twinkle"
          style={{ animationDelay: `${s.delay}s` }}
        />
      ))}
    </svg>
  );
}
