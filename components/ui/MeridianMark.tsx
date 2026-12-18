// The inclined meridians share the same poles and a common baseline.
export function MeridianMark() {
  return (
    <svg className="meridian-mark" aria-hidden="true" width="44" height="36" viewBox="0 0 44 36" fill="none">
      <g stroke="currentColor" strokeWidth="2.1">
        <circle cx="22" cy="18" r="15.8" />
        <ellipse cx="22" cy="18" rx="8.3" ry="15.8" transform="rotate(36 22 18)" />
        <path d="M1.4 33 42.6 3" />
      </g>
    </svg>
  );
}
