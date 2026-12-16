import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: site.title, template: `%s | ${site.title}` },
  description: site.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="mx-auto flex min-h-full max-w-3xl flex-col px-6 py-6 font-sans leading-relaxed">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="font-bold">{site.title}</Link>
          <nav className="flex flex-wrap gap-4 text-accent">
            <Link href="/#premise">Premise</Link>
            <Link href="/#implementation">Implementation</Link>
            <Link href="/log">Build log</Link>
            <a href={site.links.github}>GitHub</a>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 flex gap-4 text-sm opacity-70">
          <a href={site.links.linkedin}>LinkedIn</a>
          <a href={site.links.github}>Source</a>
        </footer>
      </body>
    </html>
  );
}
