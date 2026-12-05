export function Logo({
  size = 40,
  word = false,
  pill = false,
}: {
  size?: number;
  word?: boolean;
  pill?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#1A140F" />
        <g transform="translate(22.2 6.6) rotate(42)">
          <path d="M0 0 C4.2 2.4 6.2 6.6 5.8 11 C5.5 14.6 3.4 17.6 0 19.4 C-3.4 17.6 -5.5 14.6 -5.8 11 C-6.2 6.6 -4.2 2.4 0 0 Z" fill="#2F5D3A" />
          <path d="M0 1.8 C0 1.8 0.1 9.4 0 17.2" stroke="#E8F0E4" strokeWidth="0.85" strokeLinecap="round" />
          <path d="M0 6.6 L2.7 8.6 M0 10.2 L2.5 12 M0 7.6 L-2.6 9.4 M0 11.2 L-2.4 12.8" stroke="#E8F0E4" strokeWidth="0.55" strokeLinecap="round" />
        </g>
        <g transform="translate(13.6 17.1) rotate(-22)">
          <ellipse cx="0" cy="0" rx="7.15" ry="9.7" fill="#6B3F24" />
          <ellipse cx="-1.7" cy="-2.9" rx="3.1" ry="4.0" fill="#8C5A2E" opacity="0.8" />
          <path d="M0.2 -8.3 C2.4 -3.6 -2.4 3.2 0.15 8.3" stroke="#1A140F" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M1.05 -7.6 C3.0 -3.2 -1.55 3.4 0.95 7.6" stroke="#C4A574" strokeWidth="0.45" strokeLinecap="round" fill="none" opacity="0.75" />
        </g>
      </svg>
      {word ? (
        <span className="text-[1.25rem] font-semibold leading-none tracking-tight" style={{ color: "currentColor" }}>
          AgroAlerta
        </span>
      ) : null}
      {pill ? <span className="ai-pill">AI</span> : null}
    </span>
  );
}
