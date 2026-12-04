"""Profile results: attachment style, scores, answers, dashboard content and share links

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-04
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

STYLES = "('secure', 'anxious', 'avoidant', 'disorganized')"
CONFIDENCES = "('high', 'medium', 'low')"


def _jsonb(name: str) -> sa.Column:
    return sa.Column(
        name,
        postgresql.JSONB(astext_type=sa.Text()),
        server_default=sa.text("'{}'::jsonb"),
        nullable=False,
    )


def upgrade() -> None:
    op.add_column(
        "profiles",
        sa.Column(
            "interview_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "interviews.id", ondelete="SET NULL", name="fk_profiles_interview_id_interviews"
            ),
            nullable=True,
        ),
    )
    op.create_unique_constraint("uq_profiles_interview_id", "profiles", ["interview_id"])
    op.add_column("profiles", sa.Column("attachment_style", sa.String(16), nullable=True))
    op.add_column("profiles", sa.Column("secondary_style", sa.String(16), nullable=True))
    op.add_column("profiles", sa.Column("anxiety_score", sa.Float(), nullable=True))
    op.add_column("profiles", sa.Column("avoidance_score", sa.Float(), nullable=True))
    op.add_column("profiles", sa.Column("confidence", sa.String(8), nullable=True))
    op.add_column("profiles", _jsonb("answers"))
    op.add_column("profiles", _jsonb("content"))
    op.create_check_constraint(
        op.f("ck_profiles_attachment_style"),
        "profiles",
        f"attachment_style IS NULL OR attachment_style IN {STYLES}",
    )
    op.create_check_constraint(
        op.f("ck_profiles_confidence"),
        "profiles",
        f"confidence IS NULL OR confidence IN {CONFIDENCES}",
    )

    op.add_column(
        "shares",
        sa.Column(
            "profile_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("profiles.id", ondelete="CASCADE", name="fk_shares_profile_id_profiles"),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_constraint("fk_shares_profile_id_profiles", "shares", type_="foreignkey")
    op.drop_column("shares", "profile_id")

    op.drop_constraint(op.f("ck_profiles_confidence"), "profiles", type_="check")
    op.drop_constraint(op.f("ck_profiles_attachment_style"), "profiles", type_="check")
    for column in (
        "content",
        "answers",
        "confidence",
        "avoidance_score",
        "anxiety_score",
        "secondary_style",
        "attachment_style",
    ):
        op.drop_column("profiles", column)
    op.drop_constraint("uq_profiles_interview_id", "profiles", type_="unique")
    op.drop_constraint("fk_profiles_interview_id_interviews", "profiles", type_="foreignkey")
    op.drop_column("profiles", "interview_id")
