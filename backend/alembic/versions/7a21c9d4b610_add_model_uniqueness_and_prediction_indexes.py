"""Add model version uniqueness and prediction lookup indexes.

Revision ID: 7a21c9d4b610
Revises: 5ed8ffc5edf8
Create Date: 2026-12-30
"""
from alembic import op
import sqlalchemy as sa

revision = "7a21c9d4b610"
down_revision = "5ed8ffc5edf8"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("model_versions") as batch_op:
        batch_op.create_unique_constraint(
            "uq_model_versions_name_version", ["model_name", "version"]
        )
    op.create_index("ix_predictions_created_at", "predictions", ["created_at"], unique=False)
    op.create_index("ix_predictions_model_id", "predictions", ["model_id"], unique=False)


def downgrade():
    op.drop_index("ix_predictions_model_id", table_name="predictions")
    op.drop_index("ix_predictions_created_at", table_name="predictions")
    with op.batch_alter_table("model_versions") as batch_op:
        batch_op.drop_constraint("uq_model_versions_name_version", type_="unique")
