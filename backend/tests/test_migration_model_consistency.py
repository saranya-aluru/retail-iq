"""Offline check that the initial revision matches current ORM table DDL."""

import importlib.util
import re
from io import StringIO
from pathlib import Path

from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from app.database.config import Base
from app.database import models  # noqa: F401 - loads all model tables


def test_initial_migration_table_definitions_match_models():
    migration_path = Path("alembic/versions/20261120_0001_initial_schema.py")
    spec = importlib.util.spec_from_file_location("retailiq_initial_migration", migration_path)
    migration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration)

    output = StringIO()
    dialect = postgresql.dialect()
    context = MigrationContext.configure(
        dialect=dialect,
        opts={"as_sql": True, "output_buffer": output},
    )
    with Operations.context(context):
        migration.upgrade()

    migration_sql = output.getvalue()
    migration_tables = {
        name: re.sub(r"\s+", " ", body.strip()).lower()
        for name, body in re.findall(r"CREATE TABLE ([a-z_]+) \((.*?)\);", migration_sql, re.S)
    }
    assert set(migration_tables) == set(Base.metadata.tables)

    for name, table in Base.metadata.tables.items():
        expected_sql = str(CreateTable(table).compile(dialect=dialect))
        expected_match = re.search(r"CREATE TABLE [a-z_]+ \((.*)\n\)", expected_sql, re.S)
        assert expected_match is not None
        expected_body = re.sub(r"\s+", " ", expected_match.group(1).strip()).lower()
        assert migration_tables[name] == expected_body, name
