import { notFound } from "next/navigation";
import { catalogue, getBook } from "@alo/catalogue";
import { Reader } from "./Reader";

export function generateStaticParams() {
  return catalogue.flatMap((b) => b.chapters.filter((c) => c.paragraphs).map((c) => ({ id: b.id, chapter: c.id })));
}

export default async function ReadPage({ params }: { params: Promise<{ id: string; chapter: string }> }) {
  const { id, chapter } = await params;
  const book = getBook(id);
  const ch = book?.chapters.find((c) => c.id === chapter);
  if (!book || !ch?.paragraphs) notFound();
  return <Reader bookId={book.id} chapterId={ch.id} />;
}
