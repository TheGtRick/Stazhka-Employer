// Decorative artwork for the login page. Pure SVG in brand colours, no text, no external images.

// Illustration for the orange panel: a vacancy card, candidate cards, a reply arrow and a growth chart.
export function HiringIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 380" className={className} aria-hidden="true" fill="none">
      {/* soft glow */}
      <ellipse cx="260" cy="200" rx="230" ry="160" fill="#fff" opacity="0.08" />

      {/* dashed path of the "application" travelling to the vacancy */}
      <path d="M118 300 C 170 360, 300 350, 330 250" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="6 8" strokeLinecap="round" />

      {/* vacancy card */}
      <g transform="translate(250 40)">
        <rect width="230" height="200" rx="22" fill="#fff" />
        <rect x="22" y="22" width="44" height="44" rx="12" fill="#FDE9E2" />
        <path d="M34 50 v-10 a4 4 0 0 1 4 -4 h12 a4 4 0 0 1 4 4 v10 z M40 36 v-4 h8 v4" stroke="#E85D3F" strokeWidth="3" strokeLinejoin="round" />
        <rect x="80" y="26" width="110" height="12" rx="6" fill="#1F2430" opacity="0.85" />
        <rect x="80" y="46" width="70" height="9" rx="4.5" fill="#1F2430" opacity="0.25" />
        <rect x="22" y="86" width="186" height="8" rx="4" fill="#1F2430" opacity="0.12" />
        <rect x="22" y="102" width="160" height="8" rx="4" fill="#1F2430" opacity="0.12" />
        <rect x="22" y="118" width="120" height="8" rx="4" fill="#1F2430" opacity="0.12" />
        {/* skill chips */}
        <rect x="22" y="140" width="52" height="20" rx="10" fill="#FDE9E2" />
        <rect x="80" y="140" width="64" height="20" rx="10" fill="#FDE9E2" />
        <rect x="150" y="140" width="44" height="20" rx="10" fill="#D1FAE5" />
        {/* apply button */}
        <rect x="22" y="170" width="186" height="16" rx="8" fill="#E85D3F" />
      </g>

      {/* candidate cards */}
      <g transform="translate(30 150)">
        <rect x="16" y="-16" width="200" height="70" rx="18" fill="#fff" opacity="0.35" />
        <rect width="210" height="76" rx="18" fill="#fff" />
        <circle cx="40" cy="38" r="22" fill="#FDE9E2" />
        <circle cx="40" cy="32" r="8" fill="#B8431F" />
        <path d="M26 54 a14 12 0 0 1 28 0 z" fill="#B8431F" />
        <rect x="74" y="22" width="96" height="10" rx="5" fill="#1F2430" opacity="0.8" />
        <rect x="74" y="40" width="70" height="8" rx="4" fill="#1F2430" opacity="0.22" />
        {/* verified check */}
        <circle cx="188" cy="18" r="13" fill="#047857" />
        <path d="M182 18 l4 4 l8 -8" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <g transform="translate(60 250)">
        <rect width="190" height="66" rx="18" fill="#fff" />
        <circle cx="36" cy="33" r="20" fill="#FEF3C7" />
        <circle cx="36" cy="28" r="7" fill="#92400E" />
        <path d="M24 47 a12 10 0 0 1 24 0 z" fill="#92400E" />
        <rect x="66" y="20" width="84" height="10" rx="5" fill="#1F2430" opacity="0.8" />
        <rect x="66" y="37" width="60" height="8" rx="4" fill="#1F2430" opacity="0.22" />
      </g>

      {/* small chart card */}
      <g transform="translate(380 260)">
        <rect width="110" height="86" rx="18" fill="#1F2430" />
        <rect x="18" y="52" width="12" height="18" rx="4" fill="#F59E7F" />
        <rect x="38" y="40" width="12" height="30" rx="4" fill="#F59E7F" />
        <rect x="58" y="28" width="12" height="42" rx="4" fill="#E85D3F" />
        <rect x="78" y="16" width="12" height="54" rx="4" fill="#fff" />
      </g>

      {/* paper plane */}
      <g transform="translate(268 318) rotate(-35)">
        <path d="M0 14 L34 0 L22 30 L16 18 Z" fill="#fff" />
        <path d="M16 18 L34 0" stroke="#E85D3F" strokeWidth="2" />
      </g>

      {/* sparkles */}
      <path d="M220 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#fff" opacity="0.9" />
      <path d="M500 230 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" fill="#fff" opacity="0.8" />
      <circle cx="40" cy="110" r="5" fill="#fff" opacity="0.7" />
      <circle cx="350" cy="360" r="4" fill="#fff" opacity="0.6" />
    </svg>
  );
}

// Big faint rings and dots behind the orange panel.
export function PanelPattern() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 1000">
      <defs>
        <pattern id="dots-light" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="2" fill="#fff" opacity="0.12" />
        </pattern>
      </defs>
      <rect width="800" height="1000" fill="url(#dots-light)" />
      <circle cx="760" cy="60" r="220" stroke="#fff" strokeOpacity="0.12" strokeWidth="40" fill="none" />
      <circle cx="40" cy="980" r="260" fill="#B8431F" opacity="0.35" />
      <circle cx="700" cy="900" r="90" stroke="#fff" strokeOpacity="0.1" strokeWidth="18" fill="none" />
    </svg>
  );
}

// Quiet decoration for the light side: blurred brand blobs, a dot grid and a few small shapes.
export function FormSideDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-light blur-2xl" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#FDEBD3] opacity-70 blur-3xl" />
      <svg className="absolute bottom-10 right-10 h-40 w-40" viewBox="0 0 160 160">
        <defs>
          <pattern id="dots-brand" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="2" fill="#E85D3F" opacity="0.25" />
          </pattern>
        </defs>
        <rect width="160" height="160" fill="url(#dots-brand)" />
      </svg>
      <svg className="absolute left-12 top-24 h-24 w-24" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" stroke="#E85D3F" strokeOpacity="0.25" strokeWidth="3" strokeDasharray="4 8" fill="none" />
      </svg>
      <svg className="absolute right-[18%] top-[22%] h-6 w-6" viewBox="0 0 24 24">
        <path d="M12 2 l2.5 7.5 l7.5 2.5 l-7.5 2.5 l-2.5 7.5 l-2.5 -7.5 l-7.5 -2.5 l7.5 -2.5 z" fill="#E85D3F" opacity="0.35" />
      </svg>
      <svg className="absolute bottom-[26%] left-[16%] h-4 w-4" viewBox="0 0 24 24">
        <path d="M12 2 l2.5 7.5 l7.5 2.5 l-7.5 2.5 l-2.5 7.5 l-2.5 -7.5 l-7.5 -2.5 l7.5 -2.5 z" fill="#047857" opacity="0.3" />
      </svg>
      <div className="absolute bottom-[18%] right-[30%] h-3 w-3 rounded-full bg-brand opacity-30" />
      <div className="absolute left-[30%] top-[14%] h-2 w-2 rounded-full bg-[#1F2430] opacity-20" />
    </div>
  );
}
