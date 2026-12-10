import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/400-italic.css";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AccountProvider } from "@/lib/account";

export const metadata: Metadata = {
  title: { default: "Àlọ́", template: "%s · Àlọ́" },
  description: "Read, listen, or read along with African books and folktales.",
  applicationName: "Àlọ́",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF8F3" },
    { media: "(prefers-color-scheme: dark)", color: "#121124" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AccountProvider>
          <Shell>{children}</Shell>
        </AccountProvider>
      </body>
    </html>
  );
}
