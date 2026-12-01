import ChristmasBanner from './ChristmasBanner';
import { TurkeyIllustration } from './TurkeyParade';
import './ThemeBanner.css';

const THEMES = {
  classic: { eyebrow: 'A fresh start, every day', lines: ['Less clutter.', 'More calm.'], detail: 'A little breathing room for your inbox.' },
  princess: { eyebrow: 'Your inbox, with a little sparkle', lines: ['A royally', 'clean inbox.'], detail: 'Keep the gems. Sweep away the rest.' },
  turkey: { eyebrow: 'A little room for gratitude', lines: ['Full of thanks.', 'Free of clutter.'], detail: 'A cozy sweep for a calmer season.' },
};

function BannerArtwork({ colorMode }) {
  if (colorMode === 'turkey') {
    return (
      <div className="theme-banner-art harvest-art" aria-hidden="true">
        <svg className="harvest-leaves" viewBox="0 0 120 130" fill="none">
          <circle cx="61" cy="68" r="43" fill="#f5d99d" opacity=".2" />
          <path d="M9 29C4 10 25 8 29 13c4 16-3 25-20 16Z" fill="#e9b35c" />
          <path d="m11 27 12-10" stroke="#8b491f" strokeWidth="1.5" />
          <path d="M96 108c-4-21 14-28 22-23 2 18-4 27-22 23Z" fill="#d7a151" />
          <path d="m98 106 13-15" stroke="#8b491f" strokeWidth="1.5" />
          <g fill="#f4d99c"><circle cx="102" cy="24" r="2" /><circle cx="18" cy="99" r="2" /><circle cx="87" cy="117" r="2" /></g>
        </svg>
        <TurkeyIllustration className="harvest-turkey" />
      </div>
    );
  }

  if (colorMode === 'princess') {
    return (
      <svg className="theme-banner-art" viewBox="0 0 120 130" fill="none" aria-hidden="true">
        <circle cx="60" cy="66" r="43" fill="#dfb4ec" opacity=".18" />
        <ellipse cx="60" cy="111" rx="37" ry="5" fill="#f6d7ed" opacity=".15" />
        <path d="m24 52 19 15 17-30 17 30 19-15-10 43H34Z" fill="#edc16c" />
        <path d="m60 37 17 30 19-15-10 43H60Z" fill="#d8a34b" />
        <rect x="32" y="88" width="56" height="12" rx="5" fill="#f5dca2" />
        <path d="m60 62 7 9-7 10-7-10Z" fill="#b15994" />
        <circle cx="40" cy="78" r="3" fill="#a875c3" /><circle cx="80" cy="78" r="3" fill="#a875c3" />
        <g fill="#fff0fa"><circle cx="23" cy="50" r="4" /><circle cx="60" cy="34" r="4" /><circle cx="97" cy="50" r="4" /></g>
        <g fill="#f5dca2"><path d="m21 18 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" /><path d="m100 94 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" /><path d="m91 17 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" /></g>
      </svg>
    );
  }

  return (
    <svg className="theme-banner-art" viewBox="0 0 120 130" fill="none" aria-hidden="true">
      <circle cx="61" cy="65" r="44" fill="#8bb3cd" opacity=".13" />
      <ellipse cx="60" cy="111" rx="39" ry="5" fill="#d6e6ef" opacity=".12" />
      <rect x="18" y="41" width="84" height="59" rx="9" fill="#f6ead1" />
      <path d="m20 94 28-26m52 26L73 68" stroke="#d9b777" strokeWidth="2" />
      <path d="m19 44 35 29c4 3 8 3 12 0l35-29" stroke="#d9b777" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="91" cy="39" r="15" fill="#d9ae5e" />
      <path d="m84 39 5 5 10-11" stroke="#1b3e65" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 25h25M6 32h16m72 77h17" stroke="#d9ae5e" strokeWidth="2" strokeLinecap="round" />
      <circle cx="83" cy="15" r="2" fill="#f4d99c" />
    </svg>
  );
}

export default function ThemeBanner({ colorMode = 'classic' }) {
  if (colorMode === 'christmas') return <ChristmasBanner />;
  const theme = THEMES[colorMode] || THEMES.classic;

  return (
    <div className={`theme-banner banner-${colorMode}`}>
      <div className="theme-banner-copy">
        <span className="theme-banner-eyebrow">{theme.eyebrow}</span>
        <h2>{theme.lines[0]}<br />{theme.lines[1]}</h2>
        <p>{theme.detail}</p>
      </div>
      <BannerArtwork colorMode={colorMode} />
    </div>
  );
}
