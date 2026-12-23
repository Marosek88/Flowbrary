"""Flowbrary's AWS infrastructure: run through the CDK CLI, see README.md."""

import os

import aws_cdk as cdk

from stacks.app_stack import AppStack
from stacks.data_stack import DataStack
from stacks.stages import STAGES


def build(app: cdk.App, env: cdk.Environment | None = None) -> None:
    """One data stack and one app stack per stage (ADR 0016): FlowbraryData-dev, FlowbraryApp-dev,
    FlowbraryData-prod, FlowbraryApp-prod."""
    for stage in STAGES:
        DataStack(app, f"FlowbraryData-{stage}", stage=stage, env=env, termination_protection=True)
        AppStack(app, f"FlowbraryApp-{stage}", stage=stage, env=env)
    cdk.Tags.of(app).add("project", "flowbrary")


if __name__ == "__main__":
    app = cdk.App()
    # The CDK CLI fills these in from the AWS profile it runs with, so no account id lives in the
    # repo.
    env = cdk.Environment(
        account=os.environ.get("CDK_DEFAULT_ACCOUNT"),
        region=os.environ.get("CDK_DEFAULT_REGION"),
    )
    build(app, env)
    app.synth()
