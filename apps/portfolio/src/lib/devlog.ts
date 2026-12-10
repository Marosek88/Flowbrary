import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

// Daily build-log entries written by the /devlog Claude skill (see .claude/skills/devlog/SKILL.md).
// They live at the repo root so the log is independent of the site that displays it.
const DEVLOG_DIR = path.join(process.cwd(), "../../devlog/daily");

const frontmatter = z.object({
  date: z.coerce.date(),
  title: z.string(),
  summary: z.string(),
  tags: z.array(z.string()).default([]),
  jira: z.array(z.string()).default([]),
  commits: z.array(z.string()).default([]),
  hoursActive: z.number().optional(),
});

export type Entry = z.infer<typeof frontmatter> & { slug: string; body: string };

/** All entries, newest first. Runs at build time; an invalid file fails the build with its name. */
export async function getEntries(): Promise<Entry[]> {
  const files = (await fs.readdir(DEVLOG_DIR)).filter((f) => f.endsWith(".md"));
  const entries = await Promise.all(
    files.map(async (file) => {
      const { data, content } = matter(await fs.readFile(path.join(DEVLOG_DIR, file), "utf8"));
      const parsed = frontmatter.safeParse(data);
      if (!parsed.success) throw new Error(`devlog/daily/${file}: ${parsed.error.message}`);
      return { ...parsed.data, slug: file.replace(/\.md$/, ""), body: content };
    }),
  );
  return entries.sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

export const formatDate = (d: Date) => d.toISOString().slice(0, 10);
