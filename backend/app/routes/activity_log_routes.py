
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.models import ActivityLog, User
from app.authorization import has_permission

activity_logs_bp = Blueprint("activity_logs", __name__)


# Get all activity logs
@activity_logs_bp.get("/")
@jwt_required()
def get_activity_logs():

    user_id = get_jwt_identity()

    # Check whether the user has permission to view Activity Logs
    if not has_permission(user_id, "Activity Logs", "view"):
        return jsonify({
            "message": "You do not have permission to view activity logs"
        }), 403

    try:
        logs = (
            ActivityLog.query
            .order_by(ActivityLog.created_at.desc())
            .all()
        )

        activity_logs = []

        for log in logs:

            user = User.query.filter_by(
                user_id=log.performed_by
            ).first() if log.performed_by else None

            activity_logs.append({
                "activity_log_id": log.activity_log_id,
                "performed_by": log.performed_by,
                "performed_by_name": user.full_name if user else "System",
                "action": log.action,
                "module": log.module,
                "record_id": log.record_id,
                "description": log.description,
                "created_at": log.created_at.isoformat() if log.created_at else None
            })

        return jsonify({
            "activity_logs": activity_logs
        }), 200

    except Exception as e:
        return jsonify({
            "message": "Failed to retrieve activity logs",
            "error": str(e)
        }), 500
