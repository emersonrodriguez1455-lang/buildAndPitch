import type { LucideIcon } from "lucide-react";
import { AaIcon } from "../../brand/AaIcon";
import type { AaIconName } from "../../brand/icons";
import { isAaIcon } from "../../../lib/tips";

export function TipList({
  tips,
  baseDelay,
}: {
  tips: { icon: LucideIcon | AaIconName; text: string }[];
  baseDelay?: number;
}) {
  const start = baseDelay ?? 400;
  return (
    <ul className="aa4-tips">
      {tips.map(({ icon, text }, index) => (
        <li
          key={`${text}-${index}`}
          className="aa4-tip aa4-reveal"
          style={{ animationDelay: `${start + index * 160}ms` }}
        >
          <span className="aa4-tip-icon">
            {isAaIcon(icon) ? (
              <AaIcon name={icon} size={26} />
            ) : (
              (() => {
                const Icon = icon;
                return <Icon size={24} strokeWidth={1.9} aria-hidden="true" />;
              })()
            )}
          </span>
          <span className="aa4-tip-text">{text}</span>
        </li>
      ))}
    </ul>
  );
}
