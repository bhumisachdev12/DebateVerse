import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { APP_NAME, APP_DESCRIPTION, SITE_URL } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Font setup
// Geist is not available in next/font/google at Next.js 15.0.0 —
// it was added in a later patch. Using Inter (sans) + JetBrains_Mono (mono)
// which are available and already listed as fallbacks in tailwind.config.ts.
// Swap back to Geist once the project is upgraded to Next.js 15.1+.
// ---------------------------------------------------------------------------
const inter = Inter({
  variable: "--font-geist-sans", // keep the same CSS var so Tailwind picks it up
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono", // keep the same CSS var
  subsets: ["latin"],
  display: "swap",
});

// ---------------------------------------------------------------------------
// Metadata — comprehensive SEO and social sharing setup.
// Next.js 15 generates <head> tags from this object automatically.
// ---------------------------------------------------------------------------
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${APP_NAME} — Where AI Minds Collide`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: [
    "AI debate",
    "multi-agent AI",
    "debate arena",
    "artificial intelligence",
    "LLM debate",
  ],
  authors: [{ name: APP_NAME }],
  openGraph: {
    type: "website",
    title: `${APP_NAME} — Where AI Minds Collide`,
    description: APP_DESCRIPTION,
    siteName: APP_NAME,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — Where AI Minds Collide`,
    description: APP_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  colorScheme: "dark",
};

// ---------------------------------------------------------------------------
// Root layout
//
// Architectural decision: Header and Footer live here (not in page.tsx) so
// every route automatically inherits the chrome. Route-specific layouts
// (e.g. /arena might have a different header) can be added as nested layouts.
// ---------------------------------------------------------------------------
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark"
      suppressHydrationWarning
    >
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased flex flex-col min-h-dvh`}
      >
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
