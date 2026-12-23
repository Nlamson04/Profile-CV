import type { Metadata } from "next";
import { profile as p } from "@/data/profile";
import Language from "@/components/Language";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/ibm-plex-mono/500.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./cinematic.css";
import "./lab.css";
import "./practice.css";
import "./cv/print.css";
export const metadata: Metadata = {
  metadataBase: new URL(p.domain),
  openGraph: {
    type: "profile",
    images: [
      {
        url: "/assets/portrait-surface.webp",
        width: 896,
        height: 1120,
        alt: p.name.vi,
      },
    ],
  },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Language>{children}</Language>
      </body>
    </html>
  );
}
