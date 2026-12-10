import os
import socket
from urllib.parse import urlparse
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings


def is_db_available(url_str: str) -> bool:
    try:
        p = urlparse(url_str)
        host = p.hostname or "127.0.0.1"
        if host == "localhost":
            host = "127.0.0.1"
        port = p.port or 5432
        with socket.create_connection((host, port), timeout=1.0):
            return True
    except Exception:
        return False


def _sqlite_url() -> str:
    if os.environ.get("VERCEL") or not os.access(".", os.W_OK):
        return "sqlite:////tmp/resume_db.sqlite3"
    return "sqlite:///./resume_db.sqlite3"


db_url = settings.DATABASE_URL
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql+psycopg2://", 1)

parsed_host = urlparse(db_url).hostname or ""
is_local_host = parsed_host in ("db", "localhost", "127.0.0.1", "")

if db_url.startswith("postgresql") and is_local_host and not is_db_available(db_url):
    engine = create_engine(
        _sqlite_url(),
        connect_args={"check_same_thread": False},
        echo=False
    )
else:
    try:
        engine = create_engine(db_url, echo=False, pool_pre_ping=True)
    except Exception:
        engine = create_engine(
            _sqlite_url(),
            connect_args={"check_same_thread": False},
            echo=False
        )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

