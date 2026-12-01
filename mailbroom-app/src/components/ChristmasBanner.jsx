export default function ChristmasBanner() {
  return (
    <div className="christmas-banner">
      <div className="christmas-banner-copy">
        <span className="christmas-eyebrow">A little inbox magic</span>
        <h2>Merry &amp;<br />clutter-free.</h2>
        <p>Make room for a little joy.</p>
      </div>
      <svg className="christmas-tree" viewBox="0 0 110 130" fill="none" aria-hidden="true">
        <ellipse cx="55" cy="119" rx="43" ry="6" fill="#ffffff" opacity=".15" />
        <path d="M50 98h10v20H50z" fill="#d2a65a" />
        <path d="m55 15 25 35H68l25 31H77l27 29H6l27-29H17l25-31H30Z" fill="#8bb99a" />
        <path d="m55 15 10 35H55l12 31H55l13 29H6l27-29H17l25-31H30Z" fill="#c2ddbc" />
        <path d="m55 4 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#f3d786" />
        <path d="M34 49c14 6 27 7 41 3M24 78c20 8 41 10 62 3M14 105c27 7 54 8 81 2" stroke="#f3d786" strokeWidth="2" strokeLinecap="round" />
        <g fill="#c83f51"><circle cx="48" cy="43" r="4" /><circle cx="68" cy="68" r="5" /><circle cx="36" cy="91" r="5" /><circle cx="78" cy="100" r="4" /></g>
        <g fill="#fff5d9"><circle cx="45" cy="65" r="3" /><circle cx="60" cy="92" r="3" /><circle cx="28" cy="104" r="3" /></g>
        <g stroke="#f3d786" strokeWidth="1.5" strokeLinecap="round"><path d="M15 29v8m-4-4h8M94 47v8m-4-4h8M93 16v6m-3-3h6" /></g>
      </svg>
    </div>
  );
}
