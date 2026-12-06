import type { LucideIcon } from "lucide-react";

export function TipList({ tips, baseDelay }: { tips: { icon: LucideIcon; text: string }[]; baseDelay?: number }) {
  const start = baseDelay ?? 400;
  return (
    <ul className="aa4-tips">
      {tips.map(({ icon: Icon, text }, index) => (
        <li
          key={`${text}-${index}`}
          className="aa4-tip aa4-reveal"
          style={{ animationDelay: `${start + index * 160}ms` }}
        >
          <span className="aa4-tip-icon">
            <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="aa4-tip-text">{text}</span>
        </li>
      ))}
    </ul>
  );
}
