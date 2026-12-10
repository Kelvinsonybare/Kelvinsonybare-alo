"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { IconName } from "@alo/brand";
import { useAccount } from "@/lib/account";
import { registerServiceWorker } from "@/lib/offline";
import { useOnline } from "@/lib/online";
import { Icon, Mark, Wordmark } from "./Brand";

const nav: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/search", label: "Search", icon: "search" },
  { href: "/library", label: "Library", icon: "library" },
  { href: "/tonight", label: "Tonight", icon: "moon" },
];

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** Web-native shell: a sidebar on wide screens, a bottom tab bar on phones. */
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { enabled, session } = useAccount();
  const online = useOnline();
  useEffect(registerServiceWorker, []);
  const who = (session?.user.user_metadata?.display_name as string | undefined) ?? session?.user.email;
  const bare = path.startsWith("/welcome") || path.startsWith("/read/");
  const banner = !online && (
    <p role="status" className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-palm-tint px-4 py-2 text-[14px] font-medium text-palm">
      <Icon name="wifiOff" size={16} />Offline. Downloaded books still work.
    </p>
  );
  if (bare) return <>{banner}{children}</>;
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">Skip to content</a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-hair px-4 py-6 md:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2 text-[26px] text-ink" aria-label="Àlọ́, home">
          <Mark size={28} /><Wordmark />
        </Link>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-0.5">
          {nav.map((n) => {
            const on = active(path, n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] font-medium ${on ? "bg-fill text-ink" : "text-ink-2 hover:bg-fill/60"}`}>
                <Icon name={n.icon} size={20} className={on ? "text-clay" : ""} />{n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          {enabled && (
            <Link href="/account" aria-current={path === "/account" ? "page" : undefined}
              className={`mb-4 flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] font-medium ${path === "/account" ? "bg-fill text-ink" : "text-ink-2 hover:bg-fill/60"}`}>
              <Icon name="user" size={20} className={path === "/account" ? "text-clay" : ""} /><span className="truncate">{who ?? "Sign in"}</span>
            </Link>
          )}
          <p className="px-2 text-[12px] leading-snug text-ink-3">Test build. Purchases are simulated.</p>
        </div>
      </aside>
      <main id="main" className="pb-24 md:pb-10">{banner}{children}</main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-hair bg-paper/95 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur md:hidden">
        {nav.map((n) => {
          const on = active(path, n.href);
          return (
            <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
              className={`flex min-w-16 flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${on ? "text-clay" : "text-ink-3"}`}>
              <Icon name={n.icon} size={24} />{n.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
