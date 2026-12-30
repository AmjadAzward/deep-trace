"""Initial investigation record store. Adopt existing local workspaces."""

import sqlalchemy as sa
from alembic import op

revision = "001"
down_revision = None


def upgrade():
    if sa.inspect(op.get_bind()).has_table("records"):
        return
    op.create_table(
        "records",
        sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("owner", sa.String(), nullable=False),
        sa.Column("kind", sa.String(), nullable=False),
        sa.Column("parent", sa.String(32), sa.ForeignKey("records.id", ondelete="CASCADE")),
        sa.Column("created", sa.String(), nullable=False),
        sa.Column("updated", sa.String(), nullable=False),
        sa.Column("data", sa.JSON(), nullable=False),
    )
    op.create_index("by_parent", "records", ["parent"])
    op.create_index("by_owner_kind", "records", ["owner", "kind", "created"])


def downgrade():
    op.drop_table("records")
