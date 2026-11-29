"""Enable Row Level Security from app/db/rls.sql

Revision ID: 0002
Revises: 0001
Create Date: 2026-11-29
"""

from collections.abc import Sequence
from pathlib import Path

from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

RLS_SQL = Path(__file__).resolve().parents[2] / "rls.sql"

TABLES = (
    "users",
    "assessments",
    "interviews",
    "profiles",
    "safety_events",
    "shares",
    "alembic_version",
)
POLICIES = {
    "users": "users_select_own",
    "assessments": "assessments_select_own",
    "profiles": "profiles_select_own",
    "shares": "shares_select_own",
}


def upgrade() -> None:
    op.execute(RLS_SQL.read_text())


def downgrade() -> None:
    for table, policy in POLICIES.items():
        op.execute(f'drop policy if exists "{policy}" on public.{table}')
    for table in TABLES:
        op.execute(f"alter table public.{table} disable row level security")
