
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models import Role, User, UserRole, ActivityLog, Notification
from app.authorization import has_permission
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timezone
import re


roles_bp = Blueprint("roles", __name__)


# Get All Roles API
@roles_bp.get("/")
@jwt_required()
def get_roles():
    try:
        user_id = get_jwt_identity()

        if not has_permission(user_id, "Role Management", "view"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to view roles"
            }), 403

        roles = (
            Role.query
            .filter(Role.deleted_at.is_(None))
            .order_by(Role.created_at.desc())
            .all()
        )

        roles_data = [
            {
                "role_id": role.role_id,
                "role_name": role.role_name,
                "role_description": role.role_description,
                "created_at": role.created_at.isoformat() if role.created_at else None
            }
            for role in roles
        ]

        return jsonify({
            "status": "success",
            "message": "Roles fetched successfully",
            "data": roles_data
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to fetch roles"
        }), 500


# Add New Role API
@roles_bp.post("/")
@jwt_required()
def add_role():
    try:
        user_id = int(get_jwt_identity())

        if not has_permission(user_id, "Role Management", "add"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to add roles"
            }), 403

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid request data"
            }), 400

        role_name = data.get("role_name")
        role_description = data.get("role_description")

        if not isinstance(role_name, str) or not role_name.strip():
            return jsonify({
                "status": "error",
                "message": "Role name is required"
            }), 400

        role_name = role_name.strip()
        if not re.match(r"^[A-Za-z]", role_name):
            return jsonify({
        "status": "error",
        "message": "Role name must start with an alphabet character"
    }), 400
        if len(role_name) > 50:
            return jsonify({
                "status": "error",
                "message": "Role name cannot exceed 50 characters"
            }), 400

        if role_description is not None:
            if not isinstance(role_description, str):
                return jsonify({
                    "status": "error",
                    "message": "Role description must be text"
                }), 400

            role_description = role_description.strip()

            if len(role_description) > 255:
                return jsonify({
                    "status": "error",
                    "message": "Role description cannot exceed 255 characters"
                }), 400

        # Check for an existing active role
        existing_role = Role.query.filter(
            db.func.lower(Role.role_name) == role_name.lower(),
            Role.deleted_at.is_(None)
        ).first()

        if existing_role:
            return jsonify({
                "status": "error",
                "message": "Role name already exists"
            }), 409

        # Check whether a deleted role with the same name exists
        deleted_role = Role.query.filter(
            db.func.lower(Role.role_name) == role_name.lower(),
            Role.deleted_at.is_not(None)
        ).first()

        if deleted_role:
            deleted_role.deleted_at = None
            deleted_role.role_description = role_description
            deleted_role.updated_by = user_id

            # Record role reactivation
            activity = ActivityLog(
                performed_by=user_id,
                action="Reactivate",
                module="Role Management",
                record_id=deleted_role.role_id,
                description=f"Reactivated role: {deleted_role.role_name}"
            )

            db.session.add(activity)
            db.session.commit()

            return jsonify({
                "status": "success",
                "message": "Role reactivated successfully",
                "data": {
                    "role_id": deleted_role.role_id,
                    "role_name": deleted_role.role_name,
                    "role_description": deleted_role.role_description,
                    "created_at": deleted_role.created_at.isoformat() if deleted_role.created_at else None
                }
            }), 200

        # Create a new role
        new_role = Role(
            role_name=role_name,
            role_description=role_description,
            created_by=user_id
        )

        db.session.add(new_role)
        db.session.flush()

        # Record role creation
        activity = ActivityLog(
            performed_by=user_id,
            action="Create",
            module="Role Management",
            record_id=new_role.role_id,
            description=f"Created role: {new_role.role_name}"
        )

        db.session.add(activity)

        # Find all active users who have the Admin role
        admin_users = (
            db.session.query(User)
            .join(UserRole, UserRole.user_id == User.user_id)
            .join(Role, Role.role_id == UserRole.role_id)
            .filter(
                db.func.lower(Role.role_name) == "admin",
                User.deleted_at.is_(None),
                UserRole.deleted_at.is_(None),
                Role.deleted_at.is_(None)
            )
            .all()
        )

        # Create a notification for every Admin user
        for admin_user in admin_users:
            notification = Notification(
                user_id=admin_user.user_id,
                title="New Role Created",
                message=f"A new role '{new_role.role_name}' has been created."
            )

            db.session.add(notification)

        # Save role, activity log and notifications together
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Role created successfully",
            "data": {
                "role_id": new_role.role_id,
                "role_name": new_role.role_name,
                "role_description": new_role.role_description,
                "created_at": new_role.created_at.isoformat() if new_role.created_at else None
            }
        }), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Role name already exists"
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to create role"
        }), 500


# Update Role API
@roles_bp.put("/<int:role_id>")
@jwt_required()
def update_role(role_id):
    try:
        user_id = int(get_jwt_identity())

        if not has_permission(user_id, "Role Management", "update"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to update roles"
            }), 403

        role = Role.query.filter(
            Role.role_id == role_id,
            Role.deleted_at.is_(None)
        ).first()

        if not role:
            return jsonify({
                "status": "error",
                "message": "Role not found"
            }), 404

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid request data"
            }), 400

        role_name = data.get("role_name")
        role_description = data.get("role_description")

        if not isinstance(role_name, str) or not role_name.strip():
            return jsonify({
                "status": "error",
                "message": "Role name is required"
            }), 400

        role_name = role_name.strip()
        if not re.match(r"^[A-Za-z]", role_name):
            return jsonify({
        "status": "error",
        "message": "Role name must start with an alphabet character"
    }), 400
        if len(role_name) > 50:
            return jsonify({
                "status": "error",
                "message": "Role name cannot exceed 50 characters"
            }), 400

        if role_description is not None:
            if not isinstance(role_description, str):
                return jsonify({
                    "status": "error",
                    "message": "Role description must be text"
                }), 400

            role_description = role_description.strip()

            if len(role_description) > 255:
                return jsonify({
                    "status": "error",
                    "message": "Role description cannot exceed 255 characters"
                }), 400

        # Protect Admin and User role names
        protected_roles = ["admin", "user"]

        if (
            role.role_name.lower() in protected_roles
            and role_name.lower() != role.role_name.lower()
        ):
            return jsonify({
                "status": "error",
                "message": "Admin and User role names cannot be changed"
            }), 400

        # Check for duplicate active names
        existing_role = Role.query.filter(
            db.func.lower(Role.role_name) == role_name.lower(),
            Role.role_id != role_id,
            Role.deleted_at.is_(None)
        ).first()

        if existing_role:
            return jsonify({
                "status": "error",
                "message": "Role name already exists"
            }), 409

        role.role_name = role_name
        role.role_description = role_description
        role.updated_by = user_id

        # Record role update
        activity = ActivityLog(
            performed_by=user_id,
            action="Update",
            module="Role Management",
            record_id=role.role_id,
            description=f"Updated role: {role.role_name}"
        )

        db.session.add(activity)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Role updated successfully",
            "data": {
                "role_id": role.role_id,
                "role_name": role.role_name,
                "role_description": role.role_description,
                "created_at": role.created_at.isoformat() if role.created_at else None
            }
        }), 200

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Role name already exists"
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to update role"
        }), 500


# Soft Delete Role API
@roles_bp.delete("/<int:role_id>")
@jwt_required()
def delete_role(role_id):
    try:
        user_id = int(get_jwt_identity())

        if not has_permission(user_id, "Role Management", "delete"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to delete roles"
            }), 403

        role = Role.query.filter(
            Role.role_id == role_id,
            Role.deleted_at.is_(None)
        ).first()

        if not role:
            return jsonify({
                "status": "error",
                "message": "Role not found"
            }), 404

        # Protect Admin and User roles
        if role.role_name.lower() in ["admin", "user"]:
            return jsonify({
                "status": "error",
                "message": "Admin and User roles cannot be deleted"
            }), 400

        deleted_time = datetime.now(timezone.utc)
        role.deleted_at = deleted_time
        role.updated_by = user_id

        # Deactivate all active user-role assignments
        UserRole.query.filter(
            UserRole.role_id == role_id,
            UserRole.deleted_at.is_(None)
        ).update(
            {UserRole.deleted_at: deleted_time},
            synchronize_session=False
        )

        # Record role deletion
        activity = ActivityLog(
            performed_by=user_id,
            action="Delete",
            module="Role Management",
            record_id=role.role_id,
            description=f"Deleted role: {role.role_name}"
        )

        db.session.add(activity)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Role deleted successfully"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to delete role"
        }), 500
