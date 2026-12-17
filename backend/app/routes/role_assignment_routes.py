
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timezone

from app.extensions import db
from app.models import User, Role, UserRole, ActivityLog, Notification

role_assignments_bp = Blueprint("role_assignments", __name__)


# Check whether the logged-in user has the Admin role
def is_admin(user_id):
    return UserRole.query.join(
        Role, UserRole.role_id == Role.role_id
    ).filter(
        UserRole.user_id == user_id,
        UserRole.deleted_at.is_(None),
        Role.role_name.ilike("Admin"),
        Role.deleted_at.is_(None)
    ).first() is not None


# Get all active users
@role_assignments_bp.route("/users", methods=["GET"])
@jwt_required()
def get_users():
    current_user_id = int(get_jwt_identity())

    if not is_admin(current_user_id):
        return jsonify({
            "status": "error",
            "message": "Admin access required."
        }), 403

    users = User.query.filter(
        User.deleted_at.is_(None)
    ).order_by(User.user_id.desc()).all()

    return jsonify({
        "status": "success",
        "users": [
            {
                "user_id": user.user_id,
                "full_name": user.full_name,
                "email": user.email
            }
            for user in users
        ]
    }), 200


# Get all active roles
@role_assignments_bp.route("/roles", methods=["GET"])
@jwt_required()
def get_roles():
    current_user_id = int(get_jwt_identity())

    if not is_admin(current_user_id):
        return jsonify({
            "status": "error",
            "message": "Admin access required."
        }), 403

    roles = Role.query.filter(
        Role.deleted_at.is_(None)
    ).order_by(Role.role_id.asc()).all()

    return jsonify({
        "status": "success",
        "roles": [
            {
                "role_id": role.role_id,
                "role_name": role.role_name,
                "role_description": role.role_description
            }
            for role in roles
        ]
    }), 200


# Get roles assigned to a particular user
@role_assignments_bp.route("/user/<int:user_id>", methods=["GET"])
@jwt_required()
def get_user_roles(user_id):
    current_user_id = int(get_jwt_identity())

    if not is_admin(current_user_id):
        return jsonify({
            "status": "error",
            "message": "Admin access required."
        }), 403

    user = User.query.filter_by(
        user_id=user_id
    ).filter(
        User.deleted_at.is_(None)
    ).first()

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found."
        }), 404

    assignments = db.session.query(
        UserRole, Role
    ).join(
        Role, UserRole.role_id == Role.role_id
    ).filter(
        UserRole.user_id == user_id,
        UserRole.deleted_at.is_(None),
        Role.deleted_at.is_(None)
    ).all()

    return jsonify({
        "status": "success",
        "user": {
            "user_id": user.user_id,
            "full_name": user.full_name,
            "email": user.email
        },
        "roles": [
            {
                "role_id": role.role_id,
                "role_name": role.role_name,
                "user_role_id": assignment.user_role_id
            }
            for assignment, role in assignments
        ]
    }), 200


# Assign a role to a user
@role_assignments_bp.route("/user/<int:user_id>", methods=["POST"])
@jwt_required()
def assign_role(user_id):
    current_user_id = int(get_jwt_identity())

    if not is_admin(current_user_id):
        return jsonify({
            "status": "error",
            "message": "Admin access required."
        }), 403

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data."
        }), 400

    role_id = data.get("role_id")

    if not isinstance(role_id, int) or isinstance(role_id, bool) or role_id <= 0:
        return jsonify({
            "status": "error",
            "message": "A valid role_id is required."
        }), 400

    user = User.query.filter_by(
        user_id=user_id
    ).filter(
        User.deleted_at.is_(None)
    ).first()

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found."
        }), 404

    role = Role.query.filter_by(
        role_id=role_id
    ).filter(
        Role.deleted_at.is_(None)
    ).first()

    if not role:
        return jsonify({
            "status": "error",
            "message": "Role not found."
        }), 404

    assignment = UserRole.query.filter_by(
        user_id=user_id,
        role_id=role_id
    ).first()

    if assignment:
        if assignment.deleted_at is None:
            return jsonify({
                "status": "error",
                "message": "This role is already assigned to the user."
            }), 409

        assignment.deleted_at = None
        assignment.updated_by = current_user_id
        action = "Reactivate"

    else:
        assignment = UserRole(
            user_id=user_id,
            role_id=role_id,
            created_by=current_user_id
        )
        db.session.add(assignment)
        action = "Assign"

    try:
        # Generate the assignment ID
        db.session.flush()

        # Record role assignment activity
        activity_log = ActivityLog(
            performed_by=current_user_id,
            action=action,
            module="Role Assignment",
            record_id=assignment.user_role_id,
            description=f"{action} role '{role.role_name}' to user '{user.full_name}'."
        )

        db.session.add(activity_log)

        # Create notification for the user receiving the role
        notification = Notification(
            user_id=user.user_id,
            title="New Role Assigned",
            message=f"The role '{role.role_name}' has been assigned to your account."
        )

        db.session.add(notification)

        # Save assignment, activity log and notification together
        db.session.commit()

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to assign this role."
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to assign this role."
        }), 500

    return jsonify({
        "status": "success",
        "message": f"{role.role_name} role assigned successfully."
    }), 201


# Remove a role from a user
@role_assignments_bp.route(
    "/user/<int:user_id>/<int:role_id>",
    methods=["DELETE"]
)
@jwt_required()
def remove_role(user_id, role_id):
    current_user_id = int(get_jwt_identity())

    if not is_admin(current_user_id):
        return jsonify({
            "status": "error",
            "message": "Admin access required."
        }), 403

    user = User.query.filter_by(
        user_id=user_id
    ).filter(
        User.deleted_at.is_(None)
    ).first()

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found."
        }), 404

    assignment = UserRole.query.filter_by(
        user_id=user_id,
        role_id=role_id
    ).filter(
        UserRole.deleted_at.is_(None)
    ).first()

    if not assignment:
        return jsonify({
            "status": "error",
            "message": "Role assignment not found."
        }), 404

    active_role_count = db.session.query(
        UserRole.user_role_id
    ).join(
        Role, UserRole.role_id == Role.role_id
    ).filter(
        UserRole.user_id == user_id,
        UserRole.deleted_at.is_(None),
        Role.deleted_at.is_(None)
    ).count()

    if active_role_count <= 1:
        return jsonify({
            "status": "error",
            "message": "A user must have at least one active role."
        }), 400

    role = db.session.get(Role, role_id)

    assignment.deleted_at = datetime.now(timezone.utc)
    assignment.updated_by = current_user_id

    activity_log = ActivityLog(
        performed_by=current_user_id,
        action="Remove",
        module="Role Assignment",
        record_id=assignment.user_role_id,
        description=f"Removed role '{role.role_name if role else role_id}' from user '{user.full_name}'."
    )

    db.session.add(activity_log)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to remove this role assignment."
        }), 409
    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to remove this role assignment."
        }), 500

    return jsonify({
        "status": "success",
        "message": "Role removed from user successfully."
    }), 200
