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
        with socket.create_connection((host, port), timeout=0.15):
            return True
    except Exception:
        return False


if settings.DATABASE_URL.startswith("postgresql") and not is_db_available(settings.DATABASE_URL):
    engine = create_engine(
        "sqlite:///./resume_db.sqlite3",
        connect_args={"check_same_thread": False},
        echo=False
    )
else:
    try:
        engine = create_engine(settings.DATABASE_URL, echo=False, pool_pre_ping=True)
    except Exception:
        engine = create_engine(
            "sqlite:///./resume_db.sqlite3",
            connect_args={"check_same_thread": False},
            echo=False
        )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

