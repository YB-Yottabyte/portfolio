import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Geist for titles, Inter for body text (see --font-grotesk / --font-public in globals.css).
const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000/";
const TITLE = "Sai Rithwik Kukunuri · Software Engineer · AI & Automation";
const DESCRIPTION =
  "Computer Science at ASU Barrett (4.00 GPA) and incoming Digital Transformation intern at onsemi. I build AI agents, workflow automation, and full-stack software.";

export const metadata: Metadata = {
  // Origin only: Next adds any base path (/portfolio on GitHub Pages) itself.
  metadataBase: new URL(new URL(SITE_URL).origin),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Sai Rithwik Kukunuri",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        {children}
        {/* Vercel Web Analytics: cookie-free visitor counts. Only on Vercel. */}
        {process.env.NEXT_PUBLIC_DEPLOY_TARGET === "vercel" && <Analytics />}
      </body>
    </html>
  );
}
