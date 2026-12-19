"""Flowbrary's AWS infrastructure: run through the CDK CLI, see README.md."""

import os

import aws_cdk as cdk

from stacks.app_stack import AppStack
from stacks.data_stack import DataStack

app = cdk.App()

# The CDK CLI fills these in from the AWS profile it runs with, so no account id lives in the repo.
env = cdk.Environment(
    account=os.environ.get("CDK_DEFAULT_ACCOUNT"),
    region=os.environ.get("CDK_DEFAULT_REGION"),
)

DataStack(app, "FlowbraryData", env=env, termination_protection=True)
AppStack(app, "FlowbraryApp", env=env)

cdk.Tags.of(app).add("project", "flowbrary")

app.synth()
