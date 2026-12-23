"""The stages each set of stacks is deployed as (ADR 0016)."""

STAGES = ("dev", "prod")


def check_stage(stage: str) -> str:
    """Return stage if it is one of STAGES, so a typo can't create a third set of stacks."""
    if stage not in STAGES:
        raise ValueError(f"Unknown stage {stage!r}: expected one of {', '.join(STAGES)}")
    return stage
