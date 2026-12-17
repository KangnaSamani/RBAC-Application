
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

from app.extensions import db
from app.models import User, Role, Permission, UserRole
from app.authorization import has_permission

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/stats")
@jwt_required()
def get_dashboard_stats():
    try:
        # Get the logged-in user's ID
        user_id = get_jwt_identity()

        # Check whether the user has Dashboard View permission
        if not has_permission(user_id, "Dashboard", "view"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to view the dashboard"
            }), 403

        total_users = db.session.query(
            func.count(User.user_id)
        ).scalar()

        total_roles = db.session.query(
            func.count(Role.role_id)
        ).filter(
            Role.deleted_at.is_(None)
        ).scalar()

        total_permissions = db.session.query(
            func.count(Permission.role_id)
        ).scalar()

        total_assignments = db.session.query(
            func.count(UserRole.user_id)
        ).filter(
            UserRole.deleted_at.is_(None)
        ).scalar()

        return jsonify({
            "status": "success",
            "message": "Dashboard statistics fetched successfully",
            "data": {
                "total_users": total_users,
                "total_roles": total_roles,
                "total_permissions": total_permissions,
                "total_assignments": total_assignments
            }
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to fetch dashboard statistics"
        }), 500
