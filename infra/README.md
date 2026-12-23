# infra

Flowbrary's AWS backend as an AWS CDK app in Python (ADR 0009). Two stacks per stage, dev and prod (ADR 0016):

- **FlowbraryData-dev** and **FlowbraryData-prod** - the DynamoDB table and the S3 photo bucket (ADR 0008). Both are
  kept if the stack is deleted, and the table and the stack are protected against deletion. Resource names are
  generated from the stack name, so each carries its stage, and every resource is tagged `stage=dev` or `stage=prod`.
- **FlowbraryApp-dev** and **FlowbraryApp-prod** - the Lambdas and the API. Empty for now, so CDK skips them when
  deploying.

The unstaged `FlowbraryData` stack deployed by hand in FLO-16 is no longer in the app. It is empty and is removed by
hand once both stages exist (FLO-25).

## Set up

Needs Python 3.14 and Node.js 22 or newer. From this folder:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
```

## Check

```bash
.venv/bin/ruff check . && .venv/bin/ruff format --check .
.venv/bin/pytest
```

CI runs the same checks on every pull request that touches `infra/`.

## Deploy

By hand for now, to the studio's AWS account in Stockholm, `eu-north-1` (ADR 0011), until FLO-25 adds deploys from
GitHub Actions. The account and region come from the AWS profile, so the account id is not stored here. Use `npx`
with the version below: a globally installed `cdk` may be too old for the library. Always name the stack, so a deploy
meant for dev can't reach prod.

```bash
npx aws-cdk@2.1151.0 diff FlowbraryData-dev --profile <profile>
npx aws-cdk@2.1151.0 deploy FlowbraryData-dev --profile <profile>
```

Prod is the same with `FlowbraryData-prod`. A new account or region needs `npx aws-cdk@2.1151.0 bootstrap --profile
<profile>` once first.
