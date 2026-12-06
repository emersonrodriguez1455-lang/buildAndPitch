export function Eyebrow({ children, count, as }: { children: React.ReactNode; count?: number; as?: "h2" | "h3" | "p" }) {
  const Tag = as ?? "p";
  return (
    <div className="aa4-eyebrow">
      <Tag className="aa4-eyebrow-text">
        <span>{children}</span>
        {typeof count === "number" ? <span className="aa4-eyebrow-count">{count}</span> : null}
      </Tag>
    </div>
  );
}
