import Link from "next/link";
import { estimatedMinutes, type Book } from "@alo/catalogue";
import { Cover, Icon } from "./Brand";
import { Marked } from "./Marked";

export const altFor = (b: Book) => `Cover of ${b.title} by ${b.author}`;

export function meta(b: Book) {
  const mins = estimatedMinutes(b);
  return b.kind === "folktale" ? `${b.author} · about ${mins} min` : `${b.author}${b.pages ? ` · ${b.pages} pages` : ""}`;
}

/** A grouped list of books, iOS-settings style, used for folktales and results. */
export function BookList({ items }: { items: Book[] }) {
  return (
    <ul className="overflow-hidden rounded-xl bg-card">
      {items.map((b, i) => (
        <li key={b.id} className={i ? "border-t border-hair" : ""}>
          <Link href={`/book/${b.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-fill/50">
            <Cover coverKey={b.coverKey} width={40} alt="" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold"><Marked text={b.title} /></span>
              <span className="block truncate text-[13px] text-ink-3"><Marked text={meta(b)} /></span>
            </span>
            <Icon name="chevL" size={16} className="rotate-180 text-ink-3" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
