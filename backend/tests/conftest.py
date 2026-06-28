import importlib
import os
import sys

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="session")
def client(tmp_path_factory):
    project_root = os.path.dirname(os.path.dirname(__file__))
    if project_root not in sys.path:
        sys.path.insert(0, project_root)

    database_path = tmp_path_factory.mktemp("data") / "floormall-test.sqlite3"
    upload_dir = tmp_path_factory.mktemp("uploads")
    os.environ["FLOORMALL_DATABASE_PATH"] = str(database_path)
    os.environ["FLOORMALL_UPLOAD_DIR"] = str(upload_dir)
    os.environ["FLOORMALL_TOKEN_SECRET"] = "floormall-test-secret"

    app_main = importlib.import_module("app.main")

    with TestClient(app_main.app) as test_client:
        yield test_client
