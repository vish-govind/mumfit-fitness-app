import json
import logging
import os
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Optional, Union, List

from bson import json_util
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS  # type: ignore[import-untyped]
from pymongo import MongoClient

load_dotenv()

# MongoDB pipeline field/stage constants
FIELD_DURATION = "$duration"
FIELD_EXERCISE_TYPE = "$exerciseType"
STAGE_PROJECT = "$project"
STAGE_GROUP = "$group"
FIELD_ID = "$_id"
FIELD_ID_EXERCISE_TYPE = "$_id.exerciseType"

_SAFE_LOG_PATTERN = re.compile(r"[^\w.\-@]")


def _safe_log_value(value: Optional[str], max_len: int = 64) -> str:
    """Sanitise a user-supplied value before including it in a log entry."""
    if value is None:
        return "<none>"
    return _SAFE_LOG_PATTERN.sub("_", str(value))[:max_len]


app = Flask(__name__)

_cors_origins_env = os.getenv("CORS_ORIGINS", "")
_cors_origins: Union[List[str], str] = (
    _cors_origins_env.split(",") if _cors_origins_env else "*"
)
CORS(
    app,
    resources={r"/*": {"origins": _cors_origins}},
    methods=["GET", "HEAD", "POST", "OPTIONS", "PUT", "PATCH", "DELETE"],
)


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname.lower(),
            "service": "analytics",
            "message": record.getMessage(),
        }
        for key in ("method", "path", "status", "duration_ms", "username"):
            if hasattr(record, key):
                payload[key] = getattr(record, key)
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload)


handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
app.logger.handlers = [handler]
app.logger.setLevel(logging.INFO)


@app.before_request
def before_request_logging():
    request._start_time = time.time()


@app.after_request
def after_request_logging(response):
    duration_ms = int(
        (time.time() - getattr(request, "_start_time", time.time())) * 1000
    )
    app.logger.info(
        "http_request",
        extra={
            "method": request.method,
            "path": request.path,
            "status": response.status_code,
            "duration_ms": duration_ms,
        },
    )
    return response


mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
mongo_db = os.getenv("MONGO_DB", "mla-fitnessapp")

client: MongoClient[Any] = MongoClient(mongo_uri)
db = client[mongo_db]


@app.route("/", methods=["GET"])
def index():
    exercises = db.exercises.find()
    exercises_list = list(exercises)
    return json_util.dumps(exercises_list)


@app.route("/stats", methods=["GET"])
def stats():
    pipeline = [
        {
            STAGE_GROUP: {
                "_id": {"username": "$username", "exerciseType": FIELD_EXERCISE_TYPE},
                "totalDuration": {"$sum": FIELD_DURATION},
            }
        },
        {
            STAGE_GROUP: {
                "_id": "$_id.username",
                "exercises": {
                    "$push": {
                        "exerciseType": FIELD_ID_EXERCISE_TYPE,
                        "totalDuration": "$totalDuration",
                    }
                },
            }
        },
        {STAGE_PROJECT: {"username": FIELD_ID, "exercises": 1, "_id": 0}},
    ]

    stats_data = list(db.exercises.aggregate(pipeline))
    return jsonify(stats=stats_data)


@app.route("/stats/<username>", methods=["GET"])
def user_stats(username):
    pipeline = [
        {"$match": {"username": username}},
        {
            STAGE_GROUP: {
                "_id": {"username": "$username", "exerciseType": FIELD_EXERCISE_TYPE},
                "totalDuration": {"$sum": FIELD_DURATION},
            }
        },
        {
            STAGE_GROUP: {
                "_id": "$_id.username",
                "exercises": {
                    "$push": {
                        "exerciseType": FIELD_ID_EXERCISE_TYPE,
                        "totalDuration": "$totalDuration",
                    }
                },
            }
        },
        {STAGE_PROJECT: {"username": FIELD_ID, "exercises": 1, "_id": 0}},
    ]

    stats_data = list(db.exercises.aggregate(pipeline))
    return jsonify(stats=stats_data)


@app.route("/stats/weekly/", methods=["GET"])
def weekly_user_stats():
    username = request.args.get("user")
    start_date_str = request.args.get("start")
    end_date_str = request.args.get("end")

    date_format = "%Y-%m-%d"
    try:
        start_date = datetime.strptime(start_date_str, date_format)
        end_date = datetime.strptime(end_date_str, date_format) + timedelta(
            days=1
        )  # Include the whole end day

        app.logger.info(
            "fetch_weekly_stats",
            extra={
                "username": _safe_log_value(username),
                "path": request.path,
                "method": request.method,
            },
        )
    except Exception:
        app.logger.exception("date_parse_error")
        return jsonify(error="Invalid date format"), 400

    pipeline = [
        {
            "$match": {
                "username": username,
                "date": {"$gte": start_date, "$lt": end_date},
            }
        },
        {
            STAGE_GROUP: {
                "_id": {"exerciseType": FIELD_EXERCISE_TYPE},
                "totalDuration": {"$sum": FIELD_DURATION},
            }
        },
        {
            STAGE_PROJECT: {
                "exerciseType": FIELD_ID_EXERCISE_TYPE,
                "totalDuration": 1,
                "_id": 0,
            }
        },
    ]

    try:
        stats_data = list(db.exercises.aggregate(pipeline))
        return jsonify(stats=stats_data)
    except Exception:
        app.logger.exception("mongodb_query_error")
        return jsonify(error="An internal error occurred"), 500


if __name__ == "__main__":
    app.run(
        debug=os.getenv("FLASK_DEBUG", "false").lower() == "true",
        host=os.getenv("FLASK_HOST", "0.0.0.0"),
        port=int(os.getenv("FLASK_PORT", "5050")),
    )
