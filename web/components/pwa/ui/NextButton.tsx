import { ArrowRight } from "lucide-react";

export function NextButton({
  children,
  onClick,
  disabled,
  type,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button type={type ?? "button"} className="aa4-next" onClick={onClick} disabled={disabled}>
      <span className="aa4-next-text">{children}</span>
      <span className="aa4-next-circle">
        <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
      </span>
    </button>
  );
}
