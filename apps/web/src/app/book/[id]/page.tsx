import Link from "next/link";
import { notFound } from "next/navigation";
import { catalogue, estimatedMinutes, getBook, languages } from "@alo/catalogue";
import { Cover, Icon } from "@/components/Brand";
import { Marked } from "@/components/Marked";
import { altFor } from "@/components/Rows";
import { DownloadButton } from "@/components/DownloadButton";

export function generateStaticParams() {
  return catalogue.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const b = getBook((await params).id);
  return { title: b?.title ?? "Book" };
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const book = getBook((await params).id);
  if (!book) notFound();
  const mins = estimatedMinutes(book);
  const langNames = book.languages.map((c) => languages.find((l) => l.code === c)?.name ?? c);
  const first = book.chapters[0];
  const freeCount = book.chapters.filter((c) => c.free).length;
  const info: [string, string, string][] = [
    book.kind === "folktale" ? ["Length", `${mins} min`, "estimated"] : ["Pages", String(book.pages ?? "–"), "ebook"],
    ["Chapters", String(book.chapters.length), book.kind === "folktale" ? "parts" : `${freeCount} free`],
    ["Language", book.languages[0].toUpperCase(), langNames.length > 1 ? `+ ${langNames.slice(1).join(", ")}` : langNames[0]],
    ["Narrator", "—", "not recorded yet"],
  ];

  return (
    <div className="mx-auto max-w-[760px] px-5 pt-6 md:px-10 md:pt-10">
      <Link href="/" className="inline-flex items-center gap-1 text-[15px] font-medium text-clay"><Icon name="chevL" size={18} />Home</Link>

      <div className="mt-5 flex gap-5 md:gap-8">
        <Cover coverKey={book.coverKey} width={128} alt={altFor(book)} className="md:hidden" />
        <Cover coverKey={book.coverKey} width={200} alt={altFor(book)} className="hidden md:block" />
        <div className="min-w-0 pt-1">
          {book.series && <p className="text-[13px] font-medium text-ink-3"><Marked text={`${book.series.name} · ${book.series.number}`} /></p>}
          <h1 className="font-serif text-[26px] font-semibold leading-[1.1] tracking-[-0.01em] md:text-[34px]">{book.title}</h1>
          <p className="mt-1.5 font-medium text-clay"><Marked text={book.author} /></p>
          <p className="mt-1 text-[13px] text-ink-3">{book.genre}{book.sample ? " · Sample title" : ""}</p>
          <div className="mt-5 hidden gap-2.5 md:flex">
            <ReadListen bookId={book.id} chapterId={first.id} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 md:hidden"><ReadListen bookId={book.id} chapterId={first.id} /></div>

      <DownloadButton bookId={book.id} />

      <dl className="mt-6 grid grid-cols-4 border-y border-hair py-3 text-center">
        {info.map(([k, v, s], i) => (
          <div key={k} className={i ? "border-l border-hair" : ""}>
            <dt className="text-[10px] font-semibold uppercase tracking-[0.05em] text-ink-3">{k}</dt>
            <dd className="mt-0.5 text-[17px] font-bold">{v}</dd>
            <dd className="text-[11.5px] text-ink-3">{s}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 leading-relaxed text-ink-2"><Marked text={book.description} /></p>

      <h2 className="mt-8 flex items-baseline justify-between text-[19px] font-bold tracking-[-0.02em]">
        {book.kind === "folktale" ? "Parts" : "Chapters"}<span className="text-[13px] font-normal text-ink-3">{book.chapters.length}</span>
      </h2>
      <ol className="mt-2.5 overflow-hidden rounded-xl bg-card">
        {book.chapters.map((c, i) => {
          const readable = !!c.paragraphs;
          const row = (
            <>
              <span className="w-5 text-[13px] text-ink-3">{c.n}</span>
              <span className={`flex-1 font-medium ${readable ? "" : "text-ink-3"}`}>{c.title}</span>
              {c.free ? <span className="rounded bg-palm-tint px-1.5 py-0.5 text-[11px] font-semibold text-palm">Free</span>
                : <span className="text-[13px] text-ink-3">{book.priceNaira ? naira(book.priceNaira) : ""}</span>}
              {!readable && <span className="sr-only">(not in the test build)</span>}
            </>
          );
          return (
            <li key={c.id} className={i ? "border-t border-hair" : ""}>
              {readable ? <Link href={`/read/${book.id}/${c.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-fill/50">{row}</Link>
                : <div className="flex items-center gap-3 px-4 py-3">{row}</div>}
            </li>
          );
        })}
      </ol>
      {book.kind === "book" && (
        <p className="mt-3 text-[13px] text-ink-3">
          First {freeCount} chapters free, then {book.priceNaira ? naira(book.priceNaira) : "a one-off price"} to keep, or included in Àlọ́ Pass. In this test build, purchases are simulated and only the opening chapter has text.
        </p>
      )}
    </div>
  );
}

function ReadListen({ bookId, chapterId }: { bookId: string; chapterId: string }) {
  return (
    <>
      <Link href={`/read/${bookId}/${chapterId}`} className="flex h-[48px] items-center justify-center gap-2 rounded-xl bg-ink px-6 font-semibold text-paper"><Icon name="book" size={19} />Read</Link>
      <button type="button" disabled aria-describedby={`listen-note-${bookId}`} className="flex h-[48px] items-center justify-center gap-2 rounded-xl bg-fill px-6 font-semibold text-ink-3"><Icon name="headphones" size={19} />Listen</button>
      <span id={`listen-note-${bookId}`} className="sr-only">Narration hasn't been recorded yet.</span>
    </>
  );
}
