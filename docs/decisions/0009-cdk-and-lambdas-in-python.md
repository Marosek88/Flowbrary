# 0009 - AWS CDK in Python, and Lambdas in Python

- **Date:** 2026-12-18
- **Status:** accepted (changes the "CDK in TypeScript" plan in 0001)
- **Jira:** FLO-14

## Context
The backend is AWS: Lambda, Bedrock, DynamoDB and S3 (ADRs 0005 and 0008). It should be defined as code, kept in
the repo and reviewed like any other change, so an environment can be rebuilt or copied (for example a staging
one) with a single command.

ADR 0001 planned AWS CDK in TypeScript so the whole stack would be one language. Most of the code will be written
with Claude, but Marek reads, reviews and debugs it - including when a Lambda fails - and he knows Python far
better than TypeScript.

## Decision
- **AWS CDK for everything deployed to AWS**, in **Python**, in `infra/`.
- **Lambdas in Python** too, so the whole backend is one language.
- **Stateful resources are protected:** DynamoDB tables and S3 buckets keep their data if the stack is deleted
  (removal policy RETAIN) and tables have deletion protection. They live in their own stack, apart from the Lambdas
  and API, so redeploying code can't replace them.

## Alternatives considered
- **CDK in TypeScript** - the same language as the app, and the CDK's own language, but harder for Marek to review.
- **Terraform** - works across clouds, but adds a new language (HCL), and we are all in on AWS.
- **SST** - friendlier for Lambda apps, but another layer on top of CDK and CloudFormation.

## Consequences
- **Two languages in the repo:** TypeScript for the app and portfolio, Python for `infra/` and the Lambdas. Types
  can't be shared across them, so the API between the app and the Lambdas needs a written contract (for example an
  OpenAPI file) to keep both sides in step.
- **Python tooling** (a virtual environment, linting, tests) sits beside the npm workspaces, and CI needs a Python
  step. `npm run check` does not cover it yet.
- **CDK bootstrap** is needed once per AWS account and region, and failed deploys surface as CloudFormation errors,
  which can be slow to debug.
- How and when deploys run (from CI on `main`, or by hand at first) is a story in FLO-14.
