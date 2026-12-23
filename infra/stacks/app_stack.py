"""The Lambdas and the API. Empty until the first endpoint."""

from aws_cdk import Stack


class AppStack(Stack):
    """Separate from DataStack, so redeploying code can't replace the data stores."""
