export function PupSticker({ className = "size-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <ellipse cx="60" cy="118" rx="28" ry="8" fill="#000" opacity="0.15" />
      <path d="M38 78c-14 4-22 16-18 28 6 16 28 22 42 16" fill="#f4d7c4" />
      <path d="M82 78c14 4 22 16 18 28-6 16-28 22-42 16" fill="#e7b89a" />
      <ellipse cx="60" cy="78" rx="34" ry="30" fill="#f6e2d2" />
      <ellipse cx="60" cy="86" rx="16" ry="12" fill="#fff6ef" />
      <path d="M34 48c-8-18 2-30 14-26 6 2 8 10 6 16" fill="#f3c1b0" />
      <path d="M86 48c8-18-2-30-14-26-6 2-8 10-6 16" fill="#e7a090" />
      <circle cx="48" cy="74" r="4" fill="#241d2b" />
      <circle cx="72" cy="74" r="4" fill="#241d2b" />
      <ellipse cx="60" cy="84" rx="4" ry="3" fill="#c47b86" />
      <path d="M54 90c4 4 8 4 12 0" fill="none" stroke="#241d2b" strokeWidth="2" strokeLinecap="round" />
      <path d="M42 96c8 6 28 6 36 0" fill="none" stroke="#e23b4a" strokeWidth="6" strokeLinecap="round" />
      <path d="M46 96h28" stroke="#f7f1f4" strokeWidth="2" />
    </svg>
  );
}

export function GiftSticker({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="14" y="28" width="36" height="24" rx="6" fill="#f2a0c0" />
      <rect x="10" y="22" width="44" height="10" rx="4" fill="#ffd1e2" />
      <path d="M32 22v30" stroke="#fff" strokeWidth="3" />
      <path d="M32 22c-6-10-16-8-16 0 8 0 12 4 16 8 4-4 8-8 16-8 0-8-10-10-16 0z" fill="#fff" />
    </svg>
  );
}

export function MoonSticker({ className = "size-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="48" cy="48" r="36" fill="#ffe08a" />
      <circle cx="36" cy="44" r="3" fill="#241d2b" />
      <circle cx="54" cy="44" r="3" fill="#241d2b" />
      <path d="M36 58c6 6 18 6 24 0" fill="none" stroke="#241d2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff6c8" />
    </svg>
  );
}
