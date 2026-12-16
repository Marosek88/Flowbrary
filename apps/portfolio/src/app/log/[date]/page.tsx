import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { formatDate, getEntries } from "@/lib/devlog";
import { site } from "@/lib/site";

// Static export: one page per entry is generated at build time, unknown dates 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getEntries()).map((e) => ({ date: e.slug }));
}

async function getEntry(date: string) {
  return (await getEntries()).find((e) => e.slug === date);
}

export async function generateMetadata({ params }: PageProps<"/log/[date]">): Promise<Metadata> {
  const entry = await getEntry((await params).date);
  return entry ? { title: entry.title, description: entry.summary } : {};
}

export default async function EntryPage({ params }: PageProps<"/log/[date]">) {
  const entry = await getEntry((await params).date);
  if (!entry) notFound();
  return (
    <article>
      <p className="mt-12"><Link className="text-accent" href="/log">Build log</Link></p>
      <h1 className="mt-2 text-3xl font-bold">{entry.title}</h1>
      <p className="text-sm opacity-70">
        {formatDate(entry.date)}
        {entry.hoursActive && ` · ${entry.hoursActive}h active`}
      </p>
      {/* Typography styling for Markdown comes with the design pass. */}
      <div className="mt-6 space-y-4 [&_code]:font-mono [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-6">
        <Markdown remarkPlugins={[remarkGfm]}>{entry.body}</Markdown>
      </div>
      {entry.commits.length > 0 && (
        <p className="mt-6">
          Commits:{" "}
          {entry.commits.map((c) => (
            <a key={c} className="mr-2 font-mono text-accent" href={`${site.links.github}/commit/${c}`}>{c}</a>
          ))}
        </p>
      )}
    </article>
  );
}
