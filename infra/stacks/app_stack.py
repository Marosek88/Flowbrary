"""The Lambdas and the API. Empty until the first endpoint."""

from aws_cdk import Stack, Tags
from constructs import Construct

from stacks.stages import check_stage


class AppStack(Stack):
    """Separate from DataStack, so redeploying code can't replace the data stores. One per stage."""

    def __init__(self, scope: Construct, construct_id: str, *, stage: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)
        self.stage = check_stage(stage)
        Tags.of(self).add("stage", self.stage)
