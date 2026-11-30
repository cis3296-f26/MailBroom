import { useRef, useState } from 'react';
import './SparkleTrail.css';

const COLORS = ['#cb609b', '#9670c3', '#c59137'];

export default function SparkleTrail({ direction, onFinish }) {
  // Keep positions stable until the next swipe starts a new trail.
  const [sparkles] = useState(() => Array.from({ length: 12 }, (_, id) => ({
    id,
    top: `${15 + Math.random() * 57}%`,
    size: `${18 + Math.random() * 24}px`,
    duration: `${850 + Math.random() * 450}ms`,
    delay: `${Math.random() * 280}ms`,
    drift: `${-30 + Math.random() * 60}px`,
    color: COLORS[id % COLORS.length],
  })));
  const finished = useRef(new Set());

  return (
    <div className={`sparkle-trail sparkle-trail-${direction}`} aria-hidden="true">
      {sparkles.map((sparkle) => (
        <span
          key={sparkle.id}
          className="swipe-sparkle"
          style={{
            '--sparkle-top': sparkle.top,
            '--sparkle-size': sparkle.size,
            '--sparkle-duration': sparkle.duration,
            '--sparkle-delay': sparkle.delay,
            '--sparkle-drift': sparkle.drift,
            color: sparkle.color,
          }}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            finished.current.add(sparkle.id);
            if (finished.current.size === sparkles.length) onFinish();
          }}
        >
          <svg viewBox="0 0 40 40" fill="currentColor">
            <path d="M20 2c2 12 6 16 18 18-12 2-16 6-18 18C18 26 14 22 2 20 14 18 18 14 20 2Z" />
            <circle cx="33" cy="6" r="2" />
          </svg>
        </span>
      ))}
    </div>
  );
}
