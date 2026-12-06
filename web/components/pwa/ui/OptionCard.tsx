import { CheckCircle2 } from "lucide-react";

export function OptionCard({
  name,
  value,
  checked,
  onChange,
  icon,
  title,
  subtitle,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <label className={checked ? "aa4-option is-on" : "aa4-option"}>
      <input
        className="aa4-sr-only"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      {icon ? <span className="aa4-option-icon">{icon}</span> : null}
      <span className="aa4-option-copy">
        <span className="aa4-option-title">{title}</span>
        {subtitle ? <span className="aa4-option-sub">{subtitle}</span> : null}
      </span>
      {checked ? <CheckCircle2 className="aa4-option-check" size={20} strokeWidth={1.75} aria-hidden="true" /> : null}
    </label>
  );
}
