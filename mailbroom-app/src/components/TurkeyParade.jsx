import { useRef, useState } from 'react';

export function TurkeyIllustration({ className }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none">
      <g className="turkey-leg turkey-leg-back" stroke="#ad5c20" strokeWidth="4" strokeLinecap="round">
        <path d="M39 56v13l-8 3m8-3 5 3" />
      </g>
      <g className="turkey-leg turkey-leg-front" stroke="#da8c2e" strokeWidth="4" strokeLinecap="round">
        <path d="M47 56v13l-8 3m8-3 5 3" />
      </g>
      <g className="turkey-body">
        <path d="M35 52C6 51 5 36 12 33 1 19 14 12 23 23 20 3 35 3 38 23 46 7 58 16 49 31Z" fill="#a4422d" />
        <path d="M33 44 13 23m24 20L29 13m13 30 6-21" stroke="#e9ae49" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="40" cy="46" rx="21" ry="16" fill="#805033" />
        <path className="turkey-wing" d="M27 42c12-9 27-1 20 9-7 7-18 2-20-9Z" fill="#c48643" />
        <path d="M53 43c0-9-4-11-1-19" stroke="#805033" strokeWidth="13" strokeLinecap="round" />
        <circle cx="56" cy="22" r="10" fill="#db9c50" />
        <path d="m64 21 11 5-12 3Z" fill="#e9ae49" />
        <path d="M63 29c6 10-4 13-5 5l1-6" fill="#ba4538" />
        <circle cx="59" cy="20" r="2" fill="#35281f" />
        <circle cx="59.5" cy="19.5" r=".6" fill="#fffaf1" />
      </g>
    </svg>
  );
}

// Decorative flock, separate from the moving card so the last swipe also gets a parade.
export default function TurkeyParade({ direction, onFinish }) {
  // A new keyed parade gets fresh positions; rerenders keep each turkey on its path.
  const [flock] = useState(() => Array.from({ length: 3 }, (_, id) => ({
    id,
    top: `${15 + Math.random() * 57}%`,
    size: `${56 + Math.random() * 24}px`,
    duration: `${1000 + Math.random() * 400}ms`,
    delay: `${Math.random() * 240}ms`,
  })));
  const finished = useRef(new Set());

  return (
    <div className={`turkey-parade turkey-parade-${direction}`} aria-hidden="true">
      {flock.map((turkey) => (
        <div
          key={turkey.id}
          className="turkey-runner"
          style={{ '--turkey-top': turkey.top, '--turkey-size': turkey.size, '--turkey-duration': turkey.duration, '--turkey-delay': turkey.delay }}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            finished.current.add(turkey.id);
            if (finished.current.size === flock.length) onFinish();
          }}
        >
          <TurkeyIllustration className="running-turkey" />
        </div>
      ))}
    </div>
  );
}
