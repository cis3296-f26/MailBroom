import { useRef, useState } from 'react';
import './ReindeerParade.css';

export function ReindeerIllustration({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 80" fill="none">
      <g stroke="#64422c" strokeWidth="6" strokeLinecap="round">
        <path className="reindeer-leg reindeer-leg-back" d="M32 49 27 63 20 72" />
        <path className="reindeer-leg reindeer-leg-back" d="M59 49 63 63 58 72" />
      </g>
      <g className="reindeer-body">
        <path d="m23 37-12-6 3 12 11 3" fill="#f4e3c7" />
        <ellipse cx="43" cy="45" rx="25" ry="15" fill="#a77549" />
        <ellipse cx="43" cy="50" rx="17" ry="8" fill="#d6ae7b" />
        <path d="m57 45 8-23 13 5-5 25Z" fill="#a77549" />
        <path d="M70 23 67 13 59 12l5 10m14-1 9-10-1 13" fill="#a77549" />
        <g stroke="#64422c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="m72 18-3-9-7-4m7 4 2-6m-5 4-7 1M79 18l3-10 7-5m-7 5-2-6m6 3 6 3" />
        </g>
        <path d="M66 22c3-8 16-8 20 0l6 8c2 5-3 9-11 7l-11-5Z" fill="#bd8d5e" />
        <ellipse cx="85" cy="32" rx="9" ry="5" fill="#ead0a9" />
        <circle cx="92" cy="29" r="4" fill="#bd3547" />
        <circle cx="79" cy="23" r="2" fill="#30291e" />
        <circle cx="79.5" cy="22.5" r=".6" fill="#fffdfa" />
        <path d="m64 31 12 5-3 6-12-5Z" fill="#a1333f" />
        <path d="m66 38-5 11 8 3 3-13" fill="#bd3547" />
        <circle cx="71" cy="39" r="2.5" fill="#d8af56" />
      </g>
      <g stroke="#a77549" strokeWidth="6" strokeLinecap="round">
        <path className="reindeer-leg reindeer-leg-front" d="M28 50 34 63 29 73" />
        <path className="reindeer-leg reindeer-leg-front" d="M62 49 57 63 65 73" />
      </g>
    </svg>
  );
}

export default function ReindeerParade({ direction, onFinish }) {
  const [herd] = useState(() => Array.from({ length: 3 }, (_, id) => ({
    id,
    top: `${15 + Math.random() * 57}%`,
    size: `${72 + Math.random() * 24}px`,
    duration: `${1050 + Math.random() * 400}ms`,
    delay: `${Math.random() * 240}ms`,
  })));
  const finished = useRef(new Set());

  return (
    <div className={`reindeer-parade reindeer-parade-${direction}`} aria-hidden="true">
      {herd.map((reindeer) => (
        <div
          key={reindeer.id}
          className="reindeer-runner"
          style={{
            '--reindeer-top': reindeer.top,
            '--reindeer-size': reindeer.size,
            '--reindeer-duration': reindeer.duration,
            '--reindeer-delay': reindeer.delay,
          }}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            finished.current.add(reindeer.id);
            if (finished.current.size === herd.length) onFinish();
          }}
        >
          <ReindeerIllustration className="running-reindeer" />
        </div>
      ))}
    </div>
  );
}
