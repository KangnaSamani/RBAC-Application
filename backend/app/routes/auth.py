
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.user import User
from app.models.role import Role
from app.models.user_role import UserRole
from app.models.page import Page
from app.models.permission import Permission
from app.forms.auth_forms import RegisterForm, LoginForm
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy.exc import IntegrityError
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

auth_bp = Blueprint("auth", __name__)


# Get the effective permissions of a user
def get_user_permissions(user_id):

    # Get all active roles assigned to the user
    assigned_roles = (
        db.session.query(Role)
        .join(UserRole, UserRole.role_id == Role.role_id)
        .filter(
            UserRole.user_id == user_id,
            UserRole.deleted_at.is_(None),
            Role.deleted_at.is_(None)
        )
        .all()
    )

    role_ids = [role.role_id for role in assigned_roles]

    if not role_ids:
        return {}

    # Get permissions belonging to active roles and active pages
    permission_records = (
        db.session.query(Permission, Page)
        .join(Page, Permission.page_id == Page.page_id)
        .filter(
            Permission.role_id.in_(role_ids),
            Page.deleted_at.is_(None)
        )
        .all()
    )

    permissions = {}

    # Combine permissions across all assigned roles
    for permission, page in permission_records:

        if page.page_name not in permissions:
            permissions[page.page_name] = {
                "add": False,
                "view": False,
                "update": False,
                "delete": False
            }

        permissions[page.page_name]["add"] |= permission.add_allowed
        permissions[page.page_name]["view"] |= permission.view_allowed
        permissions[page.page_name]["update"] |= permission.update_allowed
        permissions[page.page_name]["delete"] |= permission.delete_allowed

    return permissions


# User Registration API
@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Request body must contain valid JSON"
        }), 400

    form = RegisterForm(formdata=None, data=data)

    if not form.validate():
        return jsonify({
            "status": "error",
            "message": "Validation failed",
            "errors": form.errors
        }), 400

    full_name = form.full_name.data.strip()
    email = form.email.data.strip().lower()
    password = form.password.data

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return jsonify({
            "status": "error",
            "message": "Email address is already registered"
        }), 409

    hashed_password = generate_password_hash(password)

    new_user = User(
        full_name=full_name,
        email=email,
        password_hash=hashed_password
    )

    # Create user without assigning a default role
    try:
        db.session.add(new_user)
        db.session.commit()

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
            "message": "Something went wrong while registering"
        }), 500

    return jsonify({
        "status": "success",
        "message": "Registration successful. Waiting for role assignment.",
        "user": {
            "user_id": new_user.user_id,
            "full_name": new_user.full_name,
            "email": new_user.email
        }
    }), 201


# User Login API
@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Request body must contain valid JSON"
        }), 400

    form = LoginForm(formdata=None, data=data)

    if not form.validate():
        return jsonify({
            "status": "error",
            "message": "Validation failed",
            "errors": form.errors
        }), 400

    email = form.email.data.strip().lower()
    password = form.password.data

    # Fetch only active users
    user = User.query.filter_by(
        email=email,
        deleted_at=None
    ).first()

    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({
            "status": "error",
            "message": "Invalid email or password"
        }), 401

    access_token = create_access_token(identity=str(user.user_id))

    return jsonify({
        "status": "success",
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "user_id": user.user_id,
            "full_name": user.full_name,
            "email": user.email
        }
    }), 200


# Get Current Logged-in User API
@auth_bp.get("/me")
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()

    # Fetch only active users
    user = User.query.filter_by(
        user_id=int(user_id),
        deleted_at=None
    ).first()

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found"
        }), 404

    # Get the user's effective permissions
    permissions = get_user_permissions(user.user_id)

    # Get all currently active assigned roles
    assigned_roles = (
        db.session.query(Role)
        .join(UserRole, UserRole.role_id == Role.role_id)
        .filter(
            UserRole.user_id == user.user_id,
            UserRole.deleted_at.is_(None),
            Role.deleted_at.is_(None)
        )
        .order_by(Role.role_name.asc())
        .all()
    )

    # Check whether the user has an active Admin role
    is_admin = (
        db.session.query(UserRole)
        .join(Role, UserRole.role_id == Role.role_id)
        .filter(
            UserRole.user_id == user.user_id,
            UserRole.deleted_at.is_(None),
            Role.deleted_at.is_(None),
            db.func.lower(Role.role_name) == "admin"
        )
        .first()
    ) is not None

    return jsonify({
        "status": "success",
        "message": "User details fetched successfully",
        "user": {
            "user_id": user.user_id,
            "full_name": user.full_name,
            "email": user.email,
            "roles": [role.role_name for role in assigned_roles],
            "created_at": (
                user.created_at.isoformat()
                if user.created_at else None
            )
        },
        "permissions": permissions,
        "is_admin": is_admin
    }), 200
