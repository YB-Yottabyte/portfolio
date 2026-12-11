import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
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

const SITE_URL = "https://yb-yottabyte.github.io/portfolio/";
const TITLE = "Sai Rithwik Kukunuri · Software Engineer · AI & Automation";
const DESCRIPTION =
  "Computer Science at ASU Barrett (4.00 GPA) and incoming Digital Transformation intern at onsemi. I build AI agents, workflow automation, and full-stack software.";

export const metadata: Metadata = {
  // Origin only: Next adds the /portfolio base path to image URLs itself.
  metadataBase: new URL("https://yb-yottabyte.github.io"),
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
      </body>
    </html>
  );
}
