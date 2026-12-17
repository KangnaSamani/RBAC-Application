
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.models import Notification

notifications_bp = Blueprint("notifications", __name__)


# Get notifications for the logged-in user
@notifications_bp.get("/")
@jwt_required()
def get_notifications():

    user_id = int(get_jwt_identity())

    try:
        notifications = Notification.query.filter_by(
            user_id=user_id
        ).order_by(
            Notification.created_at.desc()
        ).all()

        notifications_data = [
            {
                "notification_id": notification.notification_id,
                "user_id": notification.user_id,
                "title": notification.title,
                "message": notification.message,
                "created_at": (
                    notification.created_at.isoformat()
                    if notification.created_at else None
                )
            }
            for notification in notifications
        ]

        return jsonify({
            "status": "success",
            "notifications": notifications_data
        }), 200

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to fetch notifications"
        }), 500
