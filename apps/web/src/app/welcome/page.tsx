"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { languages, type Lang } from "@alo/catalogue";
import { Icon, Mark } from "@/components/Brand";
import { Marked } from "@/components/Marked";
import { usePrefs } from "@/lib/prefs";

export default function Welcome() {
  const router = useRouter();
  const { prefs, setLanguages } = usePrefs();
  const [picked, setPicked] = useState<Lang[]>(["en"]);
  useEffect(() => { if (prefs?.languages) setPicked(prefs.languages); }, [prefs?.languages]);
  const toggle = (c: Lang) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  const done = () => { setLanguages(picked); router.push("/"); };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-8 pt-10">
      <Mark size={36} />
      <h1 className="mt-8 font-serif text-[30px] font-semibold leading-[1.1] tracking-[-0.02em]">Which languages do you read or listen in?</h1>
      <p className="mt-3 text-ink-2">We'll show books and narrators in these first. You can change this any time.</p>
      <fieldset className="mt-7">
        <legend className="sr-only">Languages</legend>
        <ul className="overflow-hidden rounded-xl bg-card">
          {languages.map((l, i) => {
            const on = picked.includes(l.code);
            return (
              <li key={l.code} className={i ? "border-t border-hair" : ""}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-3.5">
                  <span className="flex-1">
                    <span className="block font-semibold">{l.name}</span>
                    <span className="block text-[13px] text-ink-3"><Marked text={l.greeting} /></span>
                  </span>
                  <input type="checkbox" checked={on} onChange={() => toggle(l.code)} className="peer sr-only" />
                  <span aria-hidden className={`grid size-6 place-items-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-clay ${on ? "bg-clay text-white" : "border-[1.5px] border-ink-3/50"}`}>
                    {on && <Icon name="check" size={15} />}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="mt-auto pt-8">
        <button type="button" onClick={done} disabled={!picked.length}
          className="h-[50px] w-full rounded-xl bg-ink text-[16px] font-semibold text-paper disabled:opacity-40">
          {picked.length ? `Continue with ${picked.length} ${picked.length === 1 ? "language" : "languages"}` : "Pick at least one"}
        </button>
      </div>
    </main>
  );
}
