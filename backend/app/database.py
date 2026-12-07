import os
from collections.abc import Generator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import StaticPool


BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / ".env"

load_dotenv(ENV_PATH)


DATABASE_MODE = os.getenv("DATABASE_MODE", "local").strip().lower()

TURSO_DATABASE_URL = os.getenv("TURSO_DATABASE_URL")
TURSO_AUTH_TOKEN = os.getenv("TURSO_AUTH_TOKEN")


if DATABASE_MODE not in {"local", "turso", "test"}:
    raise RuntimeError(
        "DATABASE_MODE deve ser 'local', 'turso' ou 'test'."
    )


if DATABASE_MODE == "test":
    DATABASE_URL = "sqlite://"

    engine = create_engine(
        DATABASE_URL,
        connect_args={
            "check_same_thread": False,
        },
        poolclass=StaticPool,
    )

    USING_TURSO = False

elif DATABASE_MODE == "turso":
    if not TURSO_DATABASE_URL or not TURSO_AUTH_TOKEN:
        raise RuntimeError(
            "TURSO_DATABASE_URL e TURSO_AUTH_TOKEN "
            "devem ser definidos para usar o Turso."
        )

    turso_host = TURSO_DATABASE_URL.removeprefix("libsql://")

    DATABASE_URL = f"sqlite+libsql://{turso_host}?secure=true"

    engine = create_engine(
        DATABASE_URL,
        connect_args={
            "auth_token": TURSO_AUTH_TOKEN,
        },
    )

    USING_TURSO = True

else:
    DATABASE_PATH = BASE_DIR / "smart_fridge.db"
    DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"

    engine = create_engine(
        DATABASE_URL,
        connect_args={
            "check_same_thread": False,
        },
    )

    USING_TURSO = False


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(
    dbapi_connection,
    _connection_record,
):
    cursor = dbapi_connection.cursor()

    try:
        cursor.execute("PRAGMA foreign_keys=ON")
    finally:
        cursor.close()


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()