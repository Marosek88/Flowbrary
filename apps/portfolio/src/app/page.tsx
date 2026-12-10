import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { formatDate, getEntries } from "@/lib/devlog";
import { site } from "@/lib/site";

export default async function Home() {
  const recent = (await getEntries()).slice(0, 3);
  return (
    <>
      <Reveal>
        <h1 className="mt-16 text-4xl font-bold tracking-tight">{site.title}</h1>
        <p className="mt-4 text-lg">{site.tagline}</p>
        <p className="mt-4">
          {site.links.app ? <a className="text-accent" href={site.links.app}>Try the app</a> : <em>App coming soon.</em>}
          {" · "}
          <a className="text-accent" href={site.links.github}>Source on GitHub</a>
        </p>
      </Reveal>

      <section id="premise" className="mt-12">
        <Reveal>
          <h2 className="text-2xl font-semibold">Premise</h2>
          <p className="mt-2">TODO: the problem, who it is for, and what the two assistants (notes, home items) do.</p>
        </Reveal>
      </section>

      <section id="implementation" className="mt-12">
        <Reveal>
          <h2 className="text-2xl font-semibold">Implementation</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>Client:</strong> Expo + React Native - one TypeScript codebase for web, iOS and Android.</li>
            <li><strong>Backend:</strong> AWS serverless (API Gateway, Lambda), infrastructure as code with CDK.</li>
            <li><strong>AI:</strong> Amazon Bedrock for note organization and image analysis.</li>
            <li><strong>Process:</strong> Jira-tracked work, ADRs for decisions, and an AI-assisted build logged daily.</li>
          </ul>
          <p className="mt-2">TODO: architecture diagram and deployment pipeline.</p>
        </Reveal>
      </section>

      <section id="log" className="mt-12">
        <Reveal>
          <h2 className="text-2xl font-semibold">Latest from the build log</h2>
          {recent.length === 0 && <p className="mt-2">No entries yet.</p>}
          <ul className="mt-2 space-y-1">
            {recent.map((e) => (
              <li key={e.slug}>
                <Link className="text-accent" href={`/log/${e.slug}`}>{formatDate(e.date)} - {e.title}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-2"><Link className="text-accent" href="/log">Full build log</Link></p>
        </Reveal>
      </section>
    </>
  );
}
