from sqlalchemy import inspect, text


def _add_column_if_missing(engine, table_name: str, column_name: str, ddl_type: str):
    inspector = inspect(engine)
    if table_name not in inspector.get_table_names():
        return
    existing_cols = {col["name"] for col in inspector.get_columns(table_name)}
    if column_name not in existing_cols:
        with engine.begin() as conn:
            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {ddl_type}"))


def ensure_schema(engine):
    """Add new nullable/default columns safely without altering or deleting existing rows or user roles."""
    _add_column_if_missing(engine, "users", "company_name", "VARCHAR")
    _add_column_if_missing(engine, "users", "designation", "VARCHAR")
    _add_column_if_missing(engine, "users", "bio", "TEXT")

    _add_column_if_missing(engine, "jobs", "preferred_skills", "TEXT")
    _add_column_if_missing(engine, "jobs", "required_experience", "INTEGER DEFAULT 0")
    _add_column_if_missing(engine, "jobs", "experience_level", "VARCHAR DEFAULT 'any'")
    _add_column_if_missing(engine, "jobs", "education_requirement", "VARCHAR")
    _add_column_if_missing(engine, "jobs", "company_name", "VARCHAR")
    _add_column_if_missing(engine, "jobs", "is_published", "INTEGER DEFAULT 1")
    _add_column_if_missing(engine, "jobs", "status", "VARCHAR DEFAULT 'open'")
    _add_column_if_missing(engine, "jobs", "created_at", "VARCHAR")

    _add_column_if_missing(engine, "evaluations", "role_context", "VARCHAR")
    _add_column_if_missing(engine, "evaluations", "details_json", "TEXT")
    _add_column_if_missing(engine, "evaluations", "created_at", "VARCHAR")

    _add_column_if_missing(engine, "resumes", "file_name", "VARCHAR")
    _add_column_if_missing(engine, "resumes", "created_at", "VARCHAR")
