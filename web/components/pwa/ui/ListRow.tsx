import { ChevronRight } from "lucide-react";

export function ListRow({
  label,
  title,
  meta,
  thumb,
  icon,
  trailing,
  onClick,
  href,
}: {
  label?: string;
  title: string;
  meta?: string;
  thumb?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const content = (
    <>
      <span className="aa4-row-thumb">
        {thumb ? <img src={thumb} alt="" loading="lazy" decoding="async" /> : icon ?? null}
      </span>
      <span className="aa4-row-copy">
        {label ? <span className="aa4-row-label">{label}</span> : null}
        <span className="aa4-row-title">{title}</span>
        {meta ? <span className="aa4-row-meta">{meta}</span> : null}
      </span>
      <span className="aa4-row-trailing">{trailing ?? <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />}</span>
    </>
  );
  if (href) {
    return (
      <a className="aa4-row" href={href}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" className="aa4-row" onClick={onClick}>
        {content}
      </button>
    );
  }
  return <div className="aa4-row">{content}</div>;
}
