export default function BrandLogo({
  size = 34,
  showText = true,
  subtitle = "ENTERPRISE V2.0",
  compactMobile = false,
}) {
  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0">
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#1d1916] to-[#110f0d] border border-[#facc15]/30 flex items-center justify-center shadow-md shadow-[#d97706]/20 shrink-0"
      >
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 3L27.2583 9.5V22.5L16 29L4.74167 22.5V9.5L16 3Z"
            stroke="url(#marigold_grad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M16 8.5L22.5 16L16 23.5L9.5 16L16 8.5Z"
            fill="url(#marigold_fill)"
            fillOpacity="0.22"
            stroke="#facc15"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="2.6" fill="#facc15" />
          <defs>
            <linearGradient
              id="marigold_grad"
              x1="4"
              y1="3"
              x2="28"
              y2="29"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#facc15" />
              <stop offset="1" stopColor="#d97706" />
            </linearGradient>
            <linearGradient
              id="marigold_fill"
              x1="9"
              y1="8"
              x2="23"
              y2="24"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#facc15" />
              <stop offset="1" stopColor="#b45309" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col min-w-0">
          <span className="font-display font-bold text-sm sm:text-[15px] tracking-tight text-[var(--text-primary)] leading-tight whitespace-nowrap">
            AI Agent Studio
          </span>
          {subtitle && (
            <span
              className={`${
                compactMobile ? "hidden sm:block" : "block"
              } text-[9px] sm:text-[10px] text-[var(--text-muted)] font-mono leading-none tracking-widest uppercase mt-0.5 whitespace-nowrap`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}