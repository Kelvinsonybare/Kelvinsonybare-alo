import { folktales } from "@alo/catalogue";
import { BookList } from "@/components/Rows";
import { Marked } from "@/components/Marked";

export const metadata = { title: "Tonight" };

export default function Tonight() {
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 md:px-10 md:pt-12">
      <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Tonight</h1>
      <p className="mt-2 text-ink-2"><Marked text="Àlọ́ Folktales: short traditional stories for the evening, retold in new words. Every one is free." /></p>
      <div className="mt-6"><BookList items={folktales} /></div>
    </div>
  );
}
