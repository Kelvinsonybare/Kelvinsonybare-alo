import { coverSvg, icons, markSvg, type IconName } from "@alo/brand";
import { Marked } from "./Marked";

export function Mark({ size = 32, moon = "var(--night)", cut = "var(--paper)", dot = true }: { size?: number; moon?: string; cut?: string; dot?: boolean }) {
  return (
    <span aria-hidden className="inline-block" style={{ width: size, height: size * (dot ? 1.04 : 0.86) }}
      dangerouslySetInnerHTML={{ __html: markSvg(moon, cut, dot).replace("<svg ", '<svg width="100%" height="100%" ') }} />
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-serif font-semibold tracking-[-0.02em] ${className}`}>
      <Marked text="Àlọ́" serif />
    </span>
  );
}

export function Icon({ name, size = 22, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={className}
      fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: icons[name] }} />
  );
}

export function Cover({ coverKey, width, alt, className = "" }: { coverKey: string; width: number; alt: string; className?: string }) {
  return (
    <div {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} className={`cover ${className}`} style={{ width, height: width * 1.5 }}
      dangerouslySetInnerHTML={{ __html: coverSvg[coverKey] ?? "" }} />
  );
}
