import { useEffect, useState } from 'react';
import { TurkeyIllustration } from './TurkeyParade';
import { ReindeerIllustration } from './ReindeerParade';
import PrincessIllustration from './PrincessIllustration';

const THEME_AVATARS = {
  turkey: TurkeyIllustration,
  princess: PrincessIllustration,
  christmas: ReindeerIllustration,
};

export default function SenderAvatar({ identity, colorMode = 'classic', className = 'sender-avatar' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);
  const [resolvedIcon, setResolvedIcon] = useState(null);
  const iconUrl = identity.iconUrl;
  const usesDesktopLoader = Boolean(window.desktopAPI?.getSenderIcon);

  useEffect(() => {
    if (!iconUrl || !usesDesktopLoader) return;
    let cancelled = false;
    window.desktopAPI.getSenderIcon(iconUrl).catch(() => null).then((src) => {
      if (!cancelled) setResolvedIcon({ url: iconUrl, src });
    });
    return () => { cancelled = true; };
  }, [iconUrl, usesDesktopLoader]);

  const checked = resolvedIcon?.url === iconUrl;
  const src = usesDesktopLoader ? (checked ? resolvedIcon.src : null) : iconUrl;
  const canLoad = src && src !== failedUrl;
  const hasIcon = canLoad && loadedUrl === src;
  const missingIcon = !iconUrl || (usesDesktopLoader && checked && !src) || (src && failedUrl === src);
  const ThemeAvatar = THEME_AVATARS[colorMode];

  return (
    <div className={className} aria-hidden="true">
      {canLoad && (
        <img
          src={src}
          alt=""
          className={hasIcon ? undefined : 'avatar-image-loading'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedUrl(src)}
          onError={() => setFailedUrl(src)}
        />
      )}
      {!hasIcon && (ThemeAvatar && missingIcon
        ? <ThemeAvatar className={`theme-avatar ${colorMode}-avatar`} />
        : identity.initials)}
    </div>
  );
}
