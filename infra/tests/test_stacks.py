import aws_cdk as cdk
import pytest
from aws_cdk.assertions import Match, Template

from app import build
from stacks.app_stack import AppStack
from stacks.data_stack import DataStack
from stacks.stages import STAGES


# Every data-store check runs for both stages: dev must be as protected as prod.
@pytest.fixture(scope="module", params=STAGES)
def data(request: pytest.FixtureRequest) -> Template:
    return Template.from_stack(DataStack(cdk.App(), f"Data-{request.param}", stage=request.param))


def test_app_has_one_data_and_one_app_stack_per_stage() -> None:
    app = cdk.App()
    build(app)
    names = sorted(child.node.id for child in app.node.children if isinstance(child, cdk.Stack))
    assert names == [
        "FlowbraryApp-dev",
        "FlowbraryApp-prod",
        "FlowbraryData-dev",
        "FlowbraryData-prod",
    ]
    # The unstaged stack from FLO-16 is no longer part of the app; it is removed by hand.
    assert app.node.try_find_child("FlowbraryData") is None


def test_data_stacks_have_termination_protection() -> None:
    app = cdk.App()
    build(app)
    for stage in STAGES:
        stack = app.node.find_child(f"FlowbraryData-{stage}")
        assert isinstance(stack, cdk.Stack) and stack.termination_protection


@pytest.mark.parametrize("stage", STAGES)
def test_stores_are_tagged_with_their_stage(stage: str) -> None:
    template = Template.from_stack(DataStack(cdk.App(), "Data", stage=stage))
    for kind in ("AWS::DynamoDB::Table", "AWS::S3::Bucket"):
        template.has_resource_properties(
            kind, {"Tags": Match.array_with([{"Key": "stage", "Value": stage}])}
        )


def test_unknown_stage_is_refused() -> None:
    with pytest.raises(ValueError, match="Unknown stage"):
        DataStack(cdk.App(), "Data", stage="qa")
    with pytest.raises(ValueError, match="Unknown stage"):
        AppStack(cdk.App(), "App", stage="staging")


def test_table_keys_and_local_indexes(data: Template) -> None:
    data.has_resource_properties(
        "AWS::DynamoDB::Table",
        {
            "KeySchema": [
                {"AttributeName": "pk", "KeyType": "HASH"},
                {"AttributeName": "sk", "KeyType": "RANGE"},
            ],
            "AttributeDefinitions": Match.array_with(
                [
                    {"AttributeName": "v", "AttributeType": "N"},
                    {"AttributeName": "hk", "AttributeType": "S"},
                ]
            ),
            "LocalSecondaryIndexes": [
                {
                    "IndexName": "changes",
                    "KeySchema": [
                        {"AttributeName": "pk", "KeyType": "HASH"},
                        {"AttributeName": "v", "KeyType": "RANGE"},
                    ],
                    "Projection": {"ProjectionType": "ALL"},
                },
                {
                    "IndexName": "history",
                    "KeySchema": [
                        {"AttributeName": "pk", "KeyType": "HASH"},
                        {"AttributeName": "hk", "KeyType": "RANGE"},
                    ],
                    "Projection": {"ProjectionType": "ALL"},
                },
            ],
            "BillingMode": "PAY_PER_REQUEST",
        },
    )


def test_table_has_no_global_index(data: Template) -> None:
    # A global index can lag behind the table and make a device miss a change (ADR 0015).
    table = next(iter(data.find_resources("AWS::DynamoDB::Table").values()))
    assert "GlobalSecondaryIndexes" not in table["Properties"]


def test_table_is_protected(data: Template) -> None:
    data.has_resource(
        "AWS::DynamoDB::Table",
        {
            "DeletionPolicy": "Retain",
            "UpdateReplacePolicy": "Retain",
            "Properties": {
                "DeletionProtectionEnabled": True,
                "PointInTimeRecoverySpecification": {"PointInTimeRecoveryEnabled": True},
            },
        },
    )


def test_bucket_is_retained_private_and_encrypted(data: Template) -> None:
    data.has_resource(
        "AWS::S3::Bucket",
        {
            "DeletionPolicy": "Retain",
            "UpdateReplacePolicy": "Retain",
            "Properties": {
                "PublicAccessBlockConfiguration": {
                    "BlockPublicAcls": True,
                    "BlockPublicPolicy": True,
                    "IgnorePublicAcls": True,
                    "RestrictPublicBuckets": True,
                },
                "BucketEncryption": {
                    "ServerSideEncryptionConfiguration": [
                        {"ServerSideEncryptionByDefault": {"SSEAlgorithm": "AES256"}}
                    ]
                },
            },
        },
    )


def test_bucket_expires_identification_photos(data: Template) -> None:
    data.has_resource_properties(
        "AWS::S3::Bucket",
        {
            "LifecycleConfiguration": {
                "Rules": Match.array_with(
                    [
                        Match.object_like(
                            {"Prefix": "tmp/", "ExpirationInDays": 7, "Status": "Enabled"}
                        )
                    ]
                )
            }
        },
    )


def test_bucket_refuses_plain_http(data: Template) -> None:
    data.has_resource_properties(
        "AWS::S3::BucketPolicy",
        {
            "PolicyDocument": {
                "Statement": Match.array_with(
                    [
                        Match.object_like(
                            {
                                "Effect": "Deny",
                                "Condition": {"Bool": {"aws:SecureTransport": "false"}},
                            }
                        )
                    ]
                )
            }
        },
    )


def test_app_stack_holds_no_data_stores() -> None:
    template = Template.from_stack(AppStack(cdk.App(), "App", stage="dev"))
    template.resource_count_is("AWS::DynamoDB::Table", 0)
    template.resource_count_is("AWS::S3::Bucket", 0)
