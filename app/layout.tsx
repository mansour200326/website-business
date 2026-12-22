import type { Metadata, Viewport } from "next";
import { manrope, instrumentSerif } from "./fonts";
import { site } from "@/config/site";
import Analytics from "@/components/Analytics";
import "./globals.css";

const title = site.meta.title || site.studioName;

export const metadata: Metadata = {
  metadataBase: new URL(site.meta.url),
  title,
  description: site.meta.description,
  openGraph: {
    type: "website",
    title,
    description: site.meta.description,
    url: site.meta.url,
    siteName: site.studioName || title,
    locale: "en_US",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Websmith — websites and WhatsApp AI receptionists.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.meta.description,
    images: ["/og.png"],
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: site.meta.themeColor,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${instrumentSerif.variable}`}>
        {/* Every entry starts at the top: disable the browser's scroll restoration
            before it can fire (runs as the body parses, ahead of hydration). */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{history.scrollRestoration='manual';window.scrollTo(0,0);}catch(e){}",
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
