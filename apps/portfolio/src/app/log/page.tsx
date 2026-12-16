import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getEntries } from "@/lib/devlog";

export const metadata: Metadata = { title: "Build log" };

export default async function LogPage() {
  const entries = await getEntries();
  return (
    <>
      <h1 className="mt-12 text-3xl font-bold">Build log</h1>
      <p className="mt-2">One entry per working day, condensed from the full record of prompts and responses behind this project.</p>
      {entries.map((e) => (
        <article key={e.slug} className="mt-8">
          <h2 className="text-xl font-semibold"><Link className="text-accent" href={`/log/${e.slug}`}>{e.title}</Link></h2>
          <p className="text-sm opacity-70">
            {formatDate(e.date)}
            {e.hoursActive && ` · ${e.hoursActive}h`}
            {e.tags.length > 0 && ` · ${e.tags.join(", ")}`}
          </p>
          <p className="mt-1">{e.summary}</p>
        </article>
      ))}
    </>
  );
}
