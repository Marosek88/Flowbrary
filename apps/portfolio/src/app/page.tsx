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
          <p className="mt-2">
            Flowbrary is for people with more books at home than they can keep track of: what they own, which shelf or
            box it is in, and who borrowed it.
          </p>
          <p className="mt-2">
            The plan is to photograph a shelf and let the app work out which books are on it, with a barcode scan for
            the ones it cannot identify. It will also track lending, keep a wish list with notes, and save quotes by
            page. The app is at an early stage, and the build log shows what exists so far.
          </p>
        </Reveal>
      </section>

      <section id="implementation" className="mt-12">
        <Reveal>
          <h2 className="text-2xl font-semibold">Implementation</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>Client:</strong> Expo + React Native - one TypeScript codebase for web, iOS and Android.</li>
            <li><strong>Backend:</strong> AWS serverless (API Gateway, Lambda; planned), infrastructure as code with CDK.</li>
            <li><strong>AI:</strong> Amazon Bedrock (planned) for identifying books from shelf photos.</li>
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
