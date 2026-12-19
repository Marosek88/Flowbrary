# infra

Flowbrary's AWS backend as an AWS CDK app in Python (ADR 0009). Two stacks:

- **FlowbraryData** - the DynamoDB table and the S3 photo bucket (ADR 0008). Both are kept if the stack is deleted,
  and the table and the stack are protected against deletion.
- **FlowbraryApp** - the Lambdas and the API. Empty for now, so CDK skips it when deploying.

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

By hand for now, to the studio's AWS account in Stockholm, `eu-north-1` (ADR 0011). The account and region come from the
AWS profile, so the account id is not stored here. Use `npx` with the version below: a globally installed `cdk` may be
too old for the library.

```bash
npx aws-cdk@2.1151.0 diff FlowbraryData --profile <profile>
npx aws-cdk@2.1151.0 deploy FlowbraryData --profile <profile>
```

A new account or region needs `npx aws-cdk@2.1151.0 bootstrap --profile <profile>` once first.
