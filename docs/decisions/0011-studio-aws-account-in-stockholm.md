# 0011 - A separate AWS account for the studio, in Stockholm

- **Date:** 2026-12-19
- **Status:** accepted
- **Jira:** FLO-16

## Context
The backend (ADRs 0005, 0008 and 0009) needed an AWS account and a region before its first deploy. The existing
personal accounts hold unrelated projects and old experiments. Moving a table and a photo bucket to another region
later is real work, so the region had to be settled before they were created.

The account was made with AWS's newer sign-up, which assigns one region from the contact country and blocks regional
services elsewhere with an organization policy. For Poland that region is Stockholm (`eu-north-1`).

## Decision
A new AWS account for the studio's work, with Flowbrary deployed to **Stockholm**.

## Alternatives considered
- **An existing personal account** - ready to use, but it would mix the studio's billing and permissions with
  unrelated projects.
- **Ireland or Frankfurt** - needs AWS's "advanced features" turned on, which can't be undone and removes spend limits,
  or another new account. Nothing in the design needs it.

## Consequences
- Data is stored in the EU. DynamoDB, S3, Lambda, API Gateway, CloudFormation and Parameter Store were all checked in
  Stockholm, and a live Bedrock call worked.
- **Bedrock:** current Claude models are offered through EU-wide or global routing, so requests may be processed in
  another region. Use the EU profiles to keep them in the EU. On this new account the quota for the newest Claude models
  is 0 (it is also 0 in `us-east-1`), so an increase has to be requested, and Anthropic's use-case form filled in,
  before the AI gateway is built.
- **Lambda** can run only 10 at once on this account (the AWS default is 1,000). Ask for more before opening the app to
  other people.
- **Free plan:** it expires in June 2027. The account has to move to the paid plan before real libraries are kept in it.
