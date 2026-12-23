"""The stores that hold people's libraries. Kept apart from the code that uses them (ADR 0009)."""

from aws_cdk import CfnOutput, Duration, RemovalPolicy, Stack, Tags
from aws_cdk import aws_dynamodb as dynamodb
from aws_cdk import aws_s3 as s3
from constructs import Construct

from stacks.stages import check_stage

CHANGES_INDEX = "changes"
HISTORY_INDEX = "history"
# Photos taken only to identify a book are deleted after this many days
# (docs/data-model.md, section 6).
TEMP_PHOTOS_PREFIX = "tmp/"
TEMP_PHOTOS_DAYS = 7


class DataStack(Stack):
    """One per stage (ADR 0016). Resource names are generated from the stack name, so they carry the
    stage too (FlowbraryData-dev-Library..., flowbrarydata-prod-photos...) and the stages can't
    share or touch each other's stores."""

    def __init__(self, scope: Construct, construct_id: str, *, stage: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)
        self.stage = check_stage(stage)
        Tags.of(self).add("stage", self.stage)

        # One table for every kind of record (docs/data-model.md, ADR 0015). pk is LIB#<libraryId>
        # for a shared library or USER#<userId> for one person's own data; sk is a kind prefix plus
        # the record's id (ROOM#id, BOOK#id, ...), or META for that partition's version counter.
        self.table = dynamodb.Table(
            self,
            "Library",
            partition_key=dynamodb.Attribute(name="pk", type=dynamodb.AttributeType.STRING),
            sort_key=dynamodb.Attribute(name="sk", type=dynamodb.AttributeType.STRING),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            point_in_time_recovery_specification=dynamodb.PointInTimeRecoverySpecification(
                point_in_time_recovery_enabled=True
            ),
            deletion_protection=True,
            removal_policy=RemovalPolicy.RETAIN,
        )

        # Local indexes, not global ones: they can be read with strong consistency, so a device
        # can't sync in the gap before an index catches up and miss a change. They can only be
        # created with the table, and cap each partition (one library, history included) at 10 GB.

        # Sync: "everything in this partition above version n", in order. Only syncable records
        # have v.
        self.table.add_local_secondary_index(
            index_name=CHANGES_INDEX,
            sort_key=dynamodb.Attribute(name="v", type=dynamodb.AttributeType.NUMBER),
            projection_type=dynamodb.ProjectionType.ALL,
        )

        # History of one record, and the clash check: hk is <recordId>#<v, 12 digits>. Only history
        # entries have hk.
        self.table.add_local_secondary_index(
            index_name=HISTORY_INDEX,
            sort_key=dynamodb.Attribute(name="hk", type=dynamodb.AttributeType.STRING),
            projection_type=dynamodb.ProjectionType.ALL,
        )

        self.photos = s3.Bucket(
            self,
            "Photos",
            block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
            object_ownership=s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
            encryption=s3.BucketEncryption.S3_MANAGED,
            enforce_ssl=True,
            removal_policy=RemovalPolicy.RETAIN,
            lifecycle_rules=[
                s3.LifecycleRule(abort_incomplete_multipart_upload_after=Duration.days(7)),
                s3.LifecycleRule(
                    prefix=TEMP_PHOTOS_PREFIX, expiration=Duration.days(TEMP_PHOTOS_DAYS)
                ),
            ],
        )

        CfnOutput(self, "LibraryTableName", value=self.table.table_name)
        CfnOutput(self, "PhotosBucketName", value=self.photos.bucket_name)
