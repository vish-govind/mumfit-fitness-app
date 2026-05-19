"""Unit tests for analytics/app.py.

MongoDB is fully mocked so no running database is required.
"""

import json
from unittest.mock import MagicMock, patch

import pytest

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------


@pytest.fixture()
def mock_db():
    """Return a MagicMock that replaces the module-level ``db`` object."""
    return MagicMock()


@pytest.fixture()
def client(mock_db):
    """Create a Flask test client with MongoDB patched out."""
    with patch("app.db", mock_db):
        import app as app_module  # resolved via conftest sys.path

        app_module.app.config["TESTING"] = True
        with app_module.app.test_client() as test_client:
            yield test_client, mock_db


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------


def _safe_log_value(value, max_len=64):
    """Import and exercise the helper directly."""
    from app import _safe_log_value as fn  # resolved via conftest sys.path

    return fn(value, max_len)


# ---------------------------------------------------------------------------
# _safe_log_value unit tests
# ---------------------------------------------------------------------------


class TestSafeLogValue:
    def test_none_returns_placeholder(self):
        assert _safe_log_value(None) == "<none>"

    def test_alphanumeric_unchanged(self):
        assert _safe_log_value("user123") == "user123"

    def test_special_chars_sanitised(self):
        result = _safe_log_value("<script>alert(1)</script>")
        assert "<" not in result
        assert ">" not in result

    def test_truncated_to_max_len(self):
        long_value = "a" * 100
        assert len(_safe_log_value(long_value, max_len=10)) == 10

    def test_allowed_chars_preserved(self):
        assert _safe_log_value("user@example.com") == "user@example.com"


# ---------------------------------------------------------------------------
# Route tests
# ---------------------------------------------------------------------------


class TestIndexRoute:
    def test_returns_200(self, client):
        test_client, mock_db = client
        # Return plain dicts; bson.json_util.dumps handles serialisation in the view
        mock_db.exercises.find.return_value = iter([])
        response = test_client.get("/")
        assert response.status_code == 200

    def test_only_accepts_get(self, client):
        test_client, _ = client
        assert test_client.post("/").status_code == 405
        assert test_client.put("/").status_code == 405


class TestStatsRoute:
    def test_returns_200_with_empty_result(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = []
        response = test_client.get("/stats")
        assert response.status_code == 200
        data = json.loads(response.data)
        assert "stats" in data
        assert data["stats"] == []

    def test_returns_aggregated_stats(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = [
            {
                "username": "alice",
                "exercises": [{"exerciseType": "run", "totalDuration": 30}],
            }
        ]
        response = test_client.get("/stats")
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data["stats"]) == 1

    def test_only_accepts_get(self, client):
        test_client, _ = client
        assert test_client.post("/stats").status_code == 405


class TestUserStatsRoute:
    def test_returns_200_for_known_user(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = [
            {"username": "alice", "exercises": []}
        ]
        response = test_client.get("/stats/alice")
        assert response.status_code == 200

    def test_returns_empty_list_for_unknown_user(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = []
        response = test_client.get("/stats/nobody")
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data["stats"] == []


class TestWeeklyStatsRoute:
    def test_returns_400_on_missing_params(self, client):
        test_client, _ = client
        response = test_client.get("/stats/weekly/")
        assert response.status_code == 400
        data = json.loads(response.data)
        assert "error" in data

    def test_returns_400_on_invalid_date_format(self, client):
        test_client, _ = client
        response = test_client.get(
            "/stats/weekly/?user=alice&start=not-a-date&end=also-bad"
        )
        assert response.status_code == 400

    def test_returns_200_with_valid_params(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = []
        response = test_client.get(
            "/stats/weekly/?user=alice&start=2024-01-01&end=2024-01-07"
        )
        assert response.status_code == 200

    def test_returns_stats_list(self, client):
        test_client, mock_db = client
        mock_db.exercises.aggregate.return_value = [
            {"exerciseType": "run", "totalDuration": 60}
        ]
        response = test_client.get(
            "/stats/weekly/?user=alice&start=2024-01-01&end=2024-01-07"
        )
        data = json.loads(response.data)
        assert "stats" in data
