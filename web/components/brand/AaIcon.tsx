import { AA_ICONS, AA_ICON_LABEL, type AaIconName } from "./icons";
// <AaIcon name="escanear" /> — hereda el color del texto (currentColor). En modo oscuro basta con color claro en el padre.
export function AaIcon({ name, size = 24, className, title }: { name: AaIconName; size?: number; className?: string; title?: string | boolean }) {
  const label = title === true ? AA_ICON_LABEL[name] : title || undefined;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: AA_ICONS[name] }} />
  );
}
export default AaIcon;
