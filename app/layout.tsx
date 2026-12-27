import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SEASON_SCRIPT } from "@/app/_lib/season";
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
const CANONICAL_URL = process.env.NEXT_PUBLIC_CANONICAL_URL ?? SITE_URL;
const TITLE = "Sai Rithwik Kukunuri · Software Engineer · AI & Automation";
const DESCRIPTION =
  "Computer Science at ASU Barrett (4.00 GPA) and incoming Digital Transformation intern at onsemi. I build AI agents, workflow automation, and full-stack software.";

export const metadata: Metadata = {
  // Origin only: Next adds any base path (/portfolio on GitHub Pages) itself.
  metadataBase: new URL(new URL(SITE_URL).origin),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Sai Rithwik Kukunuri",
  authors: [{ name: "Sai Rithwik Kukunuri", url: CANONICAL_URL }],
  creator: "Sai Rithwik Kukunuri",
  keywords: [
    "Sai Rithwik Kukunuri",
    "Sai Rithwik",
    "Rithwik Kukunuri",
    "Software Engineer",
    "AI Engineer",
    "Arizona State University",
    "ASU Barrett",
    "Computer Science",
    "AI agents",
    "Workflow automation",
    "Portfolio",
  ],
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  // Google Search Console ownership check.
  verification: { google: "Hqsn32Ir2o4OYnRU4KwJHGjgGbXk7RkPx1qboov9pgA" },
  openGraph: {
    type: "profile",
    firstName: "Sai Rithwik",
    lastName: "Kukunuri",
    url: CANONICAL_URL,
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

// Structured data: tells Google this page is about a person, so searches for
// the name can show a richer result linked to LinkedIn and GitHub.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sai Rithwik Kukunuri",
  alternateName: ["Sai Rithwik", "Rithwik Kukunuri"],
  url: CANONICAL_URL,
  image: new URL("images/portrait.jpg", CANONICAL_URL).href,
  jobTitle: "Software Engineer",
  description: DESCRIPTION,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Arizona State University",
    sameAs: "https://www.asu.edu",
  },
  knowsAbout: ["Artificial intelligence", "AI agents", "Workflow automation", "Full-stack development", "Data engineering"],
  sameAs: ["https://www.linkedin.com/in/rithwik0801", "https://github.com/YB-Yottabyte"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // The script below adds data-season before React starts.
      suppressHydrationWarning
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEASON_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
        {/* Vercel Web Analytics: cookie-free visitor counts. Only on Vercel. */}
        {process.env.NEXT_PUBLIC_DEPLOY_TARGET === "vercel" && <Analytics />}
      </body>
    </html>
  );
}
