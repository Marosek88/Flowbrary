# 0005 - AWS is the core backend

- **Date:** 2026-12-18
- **Status:** accepted (confirms the "AWS serverless + Bedrock" plan in 0001; 0003 stays in force for the static sites)
- **Jira:** FLO-14

## Context
The prototype runs on sample data in memory. Moving to real features needs a backend for sync, photo storage and
AI (Foundation epic, FLO-14). ADR 0001 planned AWS serverless with Amazon Bedrock. Since then, ADR 0003 put both
static sites on Cloudflare Workers, and Cloudflare also offers a database, storage and serverless functions, so it
was worth asking again whether the backend should follow the hosting.

The app is local first (FLO-14): the phone does as much as it can, and the cloud handles heavy work (shelf photo
recognition, AI answers) and periodic sync.

## Decision
- **AWS is the core backend.** Lambda for the logic, Amazon Bedrock for the AI.
- **One AI gateway:** a Lambda in front of Bedrock, used by both the sparkle panel and shelf scanning, so prompts,
  model choice and limits live in one place.
- **Cloudflare stays the static host for now** (ADR 0003). It's there to have something live to click on. Moving the
  static sites to AWS too, to have everything in one place, is open for later.
- Infra as code with AWS CDK in TypeScript, as planned in 0001.

## Alternatives considered
- **Cloudflare for the backend too (Workers, D1, R2)** - one vendor and one deploy pipeline, but no Bedrock. AI would
  go through another provider or back to AWS anyway, and Bedrock and Lambda are part of what the project sets out
  to show.

## Consequences
- Two providers while the sites stay on Cloudflare: the app's web build calls the AWS API across origins, so CORS
  has to be set up.
- Still to decide, each in its own ADR: the cloud database and photo storage (DynamoDB and S3 are the likely fit),
  and the on-device database and sync approach.
- `infra/` gets scaffolded with CDK when the first backend story starts.
