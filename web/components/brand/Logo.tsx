export function Logo({ size = 48, word = false }: { size?: number; word?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#0E3D28" d="M16 2c7.2 6.2 13 10.6 13 18.2C29 27.4 23.6 30 16 30S3 27.4 3 20.2C3 12.6 8.8 8.2 16 2z" />
        <path fill="#F4EFE6" d="M16 6.5c.5 5.2.3 12.2 0 18.2 2.2-4.2 3.4-8.4 3.4-12.4 0-2.2-1.2-4.2-3.4-5.8z" />
        <circle cx="22" cy="16.5" r="3.3" fill="#C47B16" />
      </svg>
      {word ? (
        <span className="leading-none">
          <span className="block font-display text-2xl text-ink">AgroAlerta</span>
          <span className="text-sm font-semibold tracking-wide text-leaf">AI</span>
        </span>
      ) : null}
    </span>
  );
}
