export function ConfidenceRing({ value }: { value: number }) {
  const current = Math.min(100, Math.max(0, Math.round(value)));
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="aa4-ring" role="img" aria-label={`${current} % de seguridad`}>
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle className="aa4-ring-track" cx="50" cy="50" r={radius} strokeWidth={10} />
        <circle
          className="aa4-ring-value"
          cx="50"
          cy="50"
          r={radius}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${(current / 100) * circumference} ${circumference}`}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="aa4-ring-number">{current} %</span>
      <span className="aa4-ring-caption">seguridad</span>
    </div>
  );
}
