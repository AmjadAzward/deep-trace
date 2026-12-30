"""Owner-scoped records with cascading investigation and evidence relationships."""

import os
import shutil
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import (
    JSON,
    Column,
    ForeignKey,
    Index,
    MetaData,
    String,
    Table,
    create_engine,
    event,
    select,
)

from .registry import ROOT

engine = create_engine(os.getenv("DATABASE_URL", f"sqlite:///{ROOT}/trace.sqlite"))
if engine.dialect.name == "sqlite":

    @event.listens_for(engine, "connect")
    def configure(db, _):
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA busy_timeout=10000")


schema = MetaData()
records = Table(
    "records",
    schema,
    Column("id", String(32), primary_key=True),
    Column("owner", String, nullable=False),
    Column("kind", String, nullable=False),
    Column("parent", String(32), ForeignKey("records.id", ondelete="CASCADE")),
    Column("created", String, nullable=False),
    Column("updated", String, nullable=False),
    Column("data", JSON, nullable=False),
    Index("by_owner_kind", "owner", "kind", "created"),
    Index("by_parent", "parent"),
)


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def unpack(row) -> dict:
    return dict(**row.data, id=row.id, created=row.created, updated=row.updated, parent=row.parent)


def create(owner: str, kind: str, data: dict, parent=None, uid=None) -> dict:
    t = now()
    uid = uid or uuid4().hex
    with engine.begin() as db:
        if parent:
            changed = db.execute(
                records.update()
                .where(records.c.id == parent, records.c.owner == owner)
                .values(updated=t)
            )
            if not changed.rowcount:
                raise HTTPException(404, "Parent missing")
        db.execute(
            records.insert().values(
                owner=owner, kind=kind, id=uid, parent=parent, data=data, created=t, updated=t
            )
        )
    return get(owner, kind, uid)


def scoped(owner, kind):
    return select(records).where(records.c.owner == owner, records.c.kind == kind)


def listing(owner, kind, parent=None, limit=None, offset=0) -> list:
    q = scoped(owner, kind)
    if parent:
        q = q.where(records.c.parent == parent)
    with engine.connect() as db:
        return [
            unpack(r)
            for r in db.execute(q.order_by(records.c.created.desc()).limit(limit).offset(offset))
        ]


def get(owner, kind, uid) -> dict:
    with engine.connect() as db:
        r = db.execute(scoped(owner, kind).where(records.c.id == uid)).first()
    if not r:
        raise HTTPException(404, "Record missing")
    return unpack(r)


def patch(owner, kind, uid, **changes) -> dict:
    with engine.begin() as db:
        r = db.execute(scoped(owner, kind).where(records.c.id == uid).with_for_update()).first()
        if not r:
            raise HTTPException(404, "Record missing")
        db.execute(
            records.update()
            .where(records.c.id == uid)
            .values(data={**r.data, **changes}, updated=now())
        )
    return get(owner, kind, uid)


def folder(uid: str):
    if len(uid) != 32 or not uid.isalnum():
        raise ValueError("Invalid storage ID")
    return ROOT / uid


ACTIVE = {"Queued", "Preprocessing", "Analyzing", "Cancelling", "Aggregating", "Explaining"}


def remove(owner, kind, uid):
    item = get(owner, kind, uid)
    ids = [uid]
    if kind == "investigations":
        ids.extend(e["id"] for e in listing(owner, "evidence", uid))
    if kind in ("investigations", "evidence"):
        for j in listing(owner, "jobs"):
            if j["parent"] in ids:
                if j["status"] in ACTIVE:
                    raise HTTPException(409, "Cancel active jobs first")
                ids.append(j["id"])
        case = uid if kind == "investigations" else item["parent"]
        for report in listing(owner, "reports", case):
            remove(owner, "reports", report["id"])
    with engine.begin() as db:
        db.execute(records.delete().where(records.c.owner == owner, records.c.id == uid))
    for i in ids:
        if folder(i).exists():
            shutil.rmtree(folder(i))
