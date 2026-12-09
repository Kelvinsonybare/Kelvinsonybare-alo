import { Fragment } from "react";

/**
 * Renders Yorùbá text so tone marks always show. Fraunces can't stack marks at
 * all, and Inter drops the acute on ẹ, so those marks are drawn by hand. Screen
 * readers get the original, correctly spelt text.
 */
export function Marked({ text, serif = false }: { text: string; serif?: boolean }) {
  const t = text.normalize("NFC");
  const re = serif ? /(\S)([̀́])/g : /([Ẹẹ])([̀́])/g;
  if (!re.test(t)) return <>{t}</>;
  re.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(t))) {
    parts.push(t.slice(last, m.index));
    const base = m[1];
    const cap = base !== base.toLowerCase();
    parts.push(
      <span key={i++} className={`yo${cap ? " yo-cap" : ""}`}>
        {base}
        <span className={`yo-mark${m[2] === "̀" ? " grave" : ""}`} />
      </span>,
    );
    last = m.index + m[0].length;
  }
  parts.push(t.slice(last));
  return (
    <>
      <span className="sr-only">{t}</span>
      <span aria-hidden>{parts.map((p, k) => <Fragment key={k}>{p}</Fragment>)}</span>
    </>
  );
}
