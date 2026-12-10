"use client";

import { getBook } from "@alo/catalogue";

/**
 * Downloads for offline reading on the web. A book's pages, and every file
 * those pages need (scripts, styles, fonts), go into the browser's cache; the
 * service worker (public/sw.js) serves them when there's no connection.
 */
const BOOKS = "alo-books-v1";
const STATIC = "alo-static-v1";
/** Pages every offline session needs, whichever book you open. */
const SHELL = ["/", "/library", "/tonight", "/search", "/account"];

export const offlineSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "caches" in window;

export function registerServiceWorker() {
  if (!offlineSupported() || process.env.NODE_ENV !== "production") return;
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

export const bookPages = (bookId: string) => {
  const b = getBook(bookId);
  if (!b) return [];
  return [`/book/${b.id}`, ...b.chapters.filter((c) => c.paragraphs).map((c) => `/read/${b.id}/${c.id}`)];
};

/** True when the connection is known to be mobile data (Chrome on Android reports this). */
export function onMobileData(): boolean {
  const c = (navigator as Navigator & { connection?: { type?: string } }).connection;
  return c?.type === "cellular";
}

const assetsIn = (text: string) => [...new Set(text.match(/\/_next\/static\/[^"'\s)\\]+/g) ?? [])];

/** Download a book. Returns the bytes stored for it. */
export async function downloadBook(bookId: string, onProgress?: (done: number, total: number) => void): Promise<number> {
  const pages = [...bookPages(bookId), ...SHELL];
  const books = await caches.open(BOOKS);
  const statics = await caches.open(STATIC);
  let bytes = 0;
  const assets = new Set<string>();
  let done = 0;
  for (const path of pages) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Couldn't fetch ${path}`);
    const html = await res.clone().text();
    bytes += new Blob([html]).size;
    await books.put(path, res);
    assetsIn(html).forEach((a) => assets.add(a));
    onProgress?.(++done, pages.length);
  }
  // Styles point at fonts; fetch those too.
  for (const a of [...assets].filter((x) => x.endsWith(".css"))) {
    const css = await (await fetch(a)).text();
    assetsIn(css).forEach((x) => assets.add(x));
  }
  for (const a of assets) {
    if (await statics.match(a)) continue;
    const res = await fetch(a);
    if (res.ok) { bytes += (await res.clone().blob()).size; await statics.put(a, res); }
  }
  return bytes;
}

export async function removeBook(bookId: string) {
  const books = await caches.open(BOOKS);
  await Promise.all(bookPages(bookId).map((p) => books.delete(p)));
}

/** Storage used by this site, as reported by the browser. */
export async function storageUsed(): Promise<number | null> {
  try { return (await navigator.storage?.estimate())?.usage ?? null; } catch { return null; }
}

export const formatBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / (1024 * 1024)).toFixed(1)} MB`;
