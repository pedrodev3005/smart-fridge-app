import os

os.environ["DATABASE_MODE"] = "test"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine, SessionLocal, DATABASE_MODE
from app.main import app


if DATABASE_MODE != "test" or engine.url.database not in (
    None, "", ":memory:"
):
    raise RuntimeError("Banco de testes não está isolado.")


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    yield

    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db():
    session = SessionLocal()

    try:
        yield session
    finally:
        session.rollback()
        session.close()


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client
