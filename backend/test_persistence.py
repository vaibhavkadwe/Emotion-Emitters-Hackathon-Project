import os
import json
import pytest
from fastapi.testclient import TestClient
from main import app

# Need to make sure main.py is importable
# Assuming main.py is in the same directory.
# Since I am in backend/, I can import main

def test_session_persistence():
    client = TestClient(app)
    state_file = "data/session_state.json"

    # Clean start
    if os.path.exists(state_file):
        os.remove(state_file)

    # Trigger a test execution
    # Need a valid test_id. I don't know the IDs, I should read test_plan.json
    # Read TEST_PLAN from main.py, but I can't access main's TEST_PLAN directly here easily.
    # Actually I can read the file data/test_plan.json

    test_plan = json.loads(open("data/test_plan.json").read())
    test_id = test_plan["tests"][0]["test_id"]

    client.post(f"/api/test-plan/execute/{test_id}", json={"test_id": test_id, "result": "PASS", "notes": "test"})

    # Verify file exists
    assert os.path.exists(state_file)
    with open(state_file, "r") as f:
        data = json.load(f)
        assert test_id in data["executed"]

    # Verify reload
    # This is tricky because the app is in-memory.
    # I might have to restart the app or just check the file content.
