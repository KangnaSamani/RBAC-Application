
import re
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models import User, Role, UserRole, ActivityLog, Notification
from app.forms.auth_forms import RegisterForm
from app.authorization import has_permission


users_bp = Blueprint("users", __name__)


# Get All Users API
@users_bp.get("/")
@jwt_required()
def get_users():
    try:
        user_id = int(get_jwt_identity())

        if not has_permission(user_id, "User Management", "view"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to view users"
            }), 403

        users = (
            User.query
            .filter(User.deleted_at.is_(None))
            .order_by(User.created_at.desc())
            .all()
        )

        users_data = [
            {
                "user_id": user.user_id,
                "full_name": user.full_name,
                "email": user.email,
                "created_at": user.created_at.isoformat() if user.created_at else None
            }
            for user in users
        ]

        return jsonify({
            "status": "success",
            "message": "Users fetched successfully",
            "data": users_data
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to fetch users"
        }), 500


# Add New User API
@users_bp.post("/")
@jwt_required()
def add_user():
    try:
        logged_in_user_id = int(get_jwt_identity())

        if not has_permission(logged_in_user_id, "User Management", "add"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to add users"
            }), 403

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid request data"
            }), 400

        # Get selected role ID
        role_id = data.get("role_id")

        if not isinstance(role_id, int) or isinstance(role_id, bool):
            return jsonify({
                "status": "error",
                "message": "Please select a valid role"
            }), 400

        # Check whether selected role exists and is active
        selected_role = Role.query.filter_by(
            role_id=role_id,
            deleted_at=None
        ).first()

        if not selected_role:
            return jsonify({
                "status": "error",
                "message": "Selected role does not exist"
            }), 404

        form = RegisterForm(formdata=None, data=data)

        if not form.validate():
            return jsonify({
                "status": "error",
                "message": "Validation failed",
                "errors": form.errors
            }), 400

        full_name = form.full_name.data.strip()

        if not re.match(r"^[A-Za-z]", full_name):
            return jsonify({
                "status": "error",
                "message": "Full name must start with an alphabet character"
            }), 400

        email = form.email.data.strip().lower()
        password = form.password.data

        existing_user = User.query.filter_by(email=email).first()

        if existing_user:
            return jsonify({
                "status": "error",
                "message": "Email address is already registered"
            }), 409

        new_user = User(
            full_name=full_name,
            email=email,
            password_hash=generate_password_hash(password)
        )

        # Create user
        db.session.add(new_user)
        db.session.flush()

        # Assign selected role to the new user
        user_role = UserRole(
            user_id=new_user.user_id,
            role_id=selected_role.role_id
        )

        db.session.add(user_role)

        # Record user creation activity
        activity = ActivityLog(
            performed_by=logged_in_user_id,
            action="Create",
            module="User Management",
            record_id=new_user.user_id,
            description=(
                f"Created user: {new_user.full_name} "
                f"and assigned role: {selected_role.role_name}"
            )
        )

        db.session.add(activity)

        # Create welcome notification for the new user
        notification = Notification(
            user_id=new_user.user_id,
            title="Welcome to AccessControl!",
            message=(
                f"Your account has been created successfully. "
                f"Your assigned role is {selected_role.role_name}."
            )
        )

        db.session.add(notification)

        # Save user, role assignment, activity and notification together
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "User created and role assigned successfully",
            "data": {
                "user_id": new_user.user_id,
                "full_name": new_user.full_name,
                "email": new_user.email,
                "role_id": selected_role.role_id,
                "role_name": selected_role.role_name,
                "created_at": (
                    new_user.created_at.isoformat()
                    if new_user.created_at else None
                )
            }
        }), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Email address is already registered"
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to create user"
        }), 500


# Update User API
@users_bp.put("/<int:user_id>")
@jwt_required()
def update_user(user_id):
    try:
        logged_in_user_id = int(get_jwt_identity())

        if not has_permission(logged_in_user_id, "User Management", "update"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to update users"
            }), 403

        user = User.query.filter(
            User.user_id == user_id,
            User.deleted_at.is_(None)
        ).first()

        if not user:
            return jsonify({
                "status": "error",
                "message": "User not found"
            }), 404

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid request data"
            }), 400

        full_name = data.get("full_name")
        email = data.get("email")

        if not isinstance(full_name, str) or not full_name.strip():
            return jsonify({
                "status": "error",
                "message": "Full name is required"
            }), 400

        full_name = full_name.strip()

        if not re.search(r"[A-Za-z]", full_name):
            return jsonify({
                "status": "error",
                "message": "Full name must contain at least one alphabet character"
            }), 400

        if len(full_name) > 100:
            return jsonify({
                "status": "error",
                "message": "Full name cannot exceed 100 characters"
            }), 400

        if not isinstance(email, str) or not email.strip():
            return jsonify({
                "status": "error",
                "message": "Email is required"
            }), 400

        email = email.strip().lower()

        if len(email) > 150 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            return jsonify({
                "status": "error",
                "message": "Please enter a valid email address"
            }), 400

        existing_user = User.query.filter(
            User.email == email,
            User.user_id != user_id
        ).first()

        if existing_user:
            return jsonify({
                "status": "error",
                "message": "Email address is already registered"
            }), 409

        user.full_name = full_name
        user.email = email

        # Record user update activity
        activity = ActivityLog(
            performed_by=logged_in_user_id,
            action="Update",
            module="User Management",
            record_id=user.user_id,
            description=f"Updated user: {user.full_name}"
        )

        db.session.add(activity)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "User updated successfully",
            "data": {
                "user_id": user.user_id,
                "full_name": user.full_name,
                "email": user.email,
                "created_at": (
                    user.created_at.isoformat()
                    if user.created_at else None
                )
            }
        }), 200

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Email address is already registered"
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to update user"
        }), 500


# Soft Delete User API
@users_bp.delete("/<int:user_id>")
@jwt_required()
def delete_user(user_id):
    try:
        logged_in_user_id = int(get_jwt_identity())

        if not has_permission(logged_in_user_id, "User Management", "delete"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to delete users"
            }), 403

        if logged_in_user_id == user_id:
            return jsonify({
                "status": "error",
                "message": "You cannot delete your own account"
            }), 400

        user = User.query.filter(
            User.user_id == user_id,
            User.deleted_at.is_(None)
        ).first()

        if not user:
            return jsonify({
                "status": "error",
                "message": "User not found"
            }), 404

        user.deleted_at = datetime.now(timezone.utc)

        # Record user deletion activity
        activity = ActivityLog(
            performed_by=logged_in_user_id,
            action="Delete",
            module="User Management",
            record_id=user.user_id,
            description=f"Deleted user: {user.full_name}"
        )

        db.session.add(activity)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "User deleted successfully"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to delete user"
        }), 500


# Get Available Roles API
@users_bp.get("/available-roles")
@jwt_required()
def get_available_roles():
    try:
        user_id = int(get_jwt_identity())

        if not has_permission(user_id, "User Management", "add"):
            return jsonify({
                "status": "error",
                "message": "You do not have permission to assign roles to users"
            }), 403

        roles = (
            Role.query
            .filter(Role.deleted_at.is_(None))
            .order_by(Role.role_name.asc())
            .all()
        )

        roles_data = [
            {
                "role_id": role.role_id,
                "role_name": role.role_name
            }
            for role in roles
        ]

        return jsonify({
            "status": "success",
            "message": "Available roles fetched successfully",
            "data": roles_data
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to fetch available roles"
        }), 500
