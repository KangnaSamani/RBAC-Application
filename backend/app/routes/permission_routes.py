
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models import Role, Page, Permission, ActivityLog
from app.authorization import has_permission


permissions_bp = Blueprint("permissions", __name__)


# Get roles for Permission Management dropdown
@permissions_bp.route("/roles", methods=["GET"])
@jwt_required()
def get_permission_roles():
    user_id = int(get_jwt_identity())

    if not has_permission(user_id, "Permission Management", "view"):
        return jsonify({
            "status": "error",
            "message": "Permission denied"
        }), 403

    try:
        roles = Role.query.filter_by(deleted_at=None).all()

        return jsonify({
            "status": "success",
            "message": "Roles fetched successfully",
            "data": [
                {
                    "role_id": role.role_id,
                    "role_name": role.role_name,
                    "role_description": getattr(role, "role_description", None)
                }
                for role in roles
            ]
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": "Unable to fetch roles",
            "error": str(e)
        }), 500


# Get all available pages
@permissions_bp.route("/pages", methods=["GET"])
@jwt_required()
def get_pages():
    user_id = int(get_jwt_identity())

    if not has_permission(user_id, "Permission Management", "view"):
        return jsonify({
            "status": "error",
            "message": "Permission denied"
        }), 403

    try:
        pages = Page.query.filter_by(deleted_at=None).all()

        return jsonify({
            "status": "success",
            "message": "Pages fetched successfully",
            "data": [
                {
                    "page_id": page.page_id,
                    "page_name": page.page_name
                }
                for page in pages
            ]
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": "Unable to fetch pages",
            "error": str(e)
        }), 500


# Get permissions for a selected role
@permissions_bp.route("/role/<int:role_id>", methods=["GET"])
@jwt_required()
def get_role_permissions(role_id):
    user_id = int(get_jwt_identity())

    if not has_permission(user_id, "Permission Management", "view"):
        return jsonify({
            "status": "error",
            "message": "Permission denied"
        }), 403

    try:
        role = Role.query.filter_by(
            role_id=role_id,
            deleted_at=None
        ).first()

        if not role:
            return jsonify({
                "status": "error",
                "message": "Role not found"
            }), 404

        pages = Page.query.filter_by(deleted_at=None).all()

        permissions = []

        for page in pages:
            permission = Permission.query.filter_by(
                role_id=role_id,
                page_id=page.page_id
            ).first()

            permissions.append({
                "page_id": page.page_id,
                "page_name": page.page_name,
                "add_allowed": permission.add_allowed if permission else False,
                "view_allowed": permission.view_allowed if permission else False,
                "update_allowed": permission.update_allowed if permission else False,
                "delete_allowed": permission.delete_allowed if permission else False
            })

        return jsonify({
            "status": "success",
            "message": "Role permissions fetched successfully",
            "data": permissions
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": "Unable to fetch role permissions",
            "error": str(e)
        }), 500


# Save permissions for a selected role
@permissions_bp.route("/role/<int:role_id>", methods=["PUT"])
@jwt_required()
def save_role_permissions(role_id):
    user_id = int(get_jwt_identity())

    try:
        role = Role.query.filter_by(
            role_id=role_id,
            deleted_at=None
        ).first()

        if not role:
            return jsonify({
                "status": "error",
                "message": "Role not found"
            }), 404

        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid request data"
            }), 400

        permissions_data = data.get("permissions")

        if not isinstance(permissions_data, list):
            return jsonify({
                "status": "error",
                "message": "Permissions must be a list"
            }), 400

        valid_pages = Page.query.filter_by(deleted_at=None).all()
        valid_page_ids = {page.page_id for page in valid_pages}

        seen_page_ids = set()
        validated_permissions = []

        fields = [
            "add_allowed",
            "view_allowed",
            "update_allowed",
            "delete_allowed"
        ]

        for item in permissions_data:
            if not isinstance(item, dict):
                return jsonify({
                    "status": "error",
                    "message": "Invalid permission entry"
                }), 400

            page_id = item.get("page_id")

            if not isinstance(page_id, int) or isinstance(page_id, bool):
                return jsonify({
                    "status": "error",
                    "message": "Invalid page ID"
                }), 400

            if page_id in seen_page_ids:
                return jsonify({
                    "status": "error",
                    "message": "Duplicate page ID found"
                }), 400

            seen_page_ids.add(page_id)

            for field in fields:
                if field not in item or not isinstance(item[field], bool):
                    return jsonify({
                        "status": "error",
                        "message": f"{field} must be true or false"
                    }), 400

            if page_id not in valid_page_ids:
                return jsonify({
                    "status": "error",
                    "message": "One or more pages are invalid"
                }), 400

            validated_permissions.append(item)

        # Check authorization before making changes
        permission_changes = []

        for item in validated_permissions:
            existing_permission = Permission.query.filter_by(
                role_id=role_id,
                page_id=item["page_id"]
            ).first()

            if existing_permission:
                if not has_permission(
                    user_id,
                    "Permission Management",
                    "update"
                ):
                    return jsonify({
                        "status": "error",
                        "message": "You do not have permission to update permissions"
                    }), 403
            else:
                if not has_permission(
                    user_id,
                    "Permission Management",
                    "add"
                ):
                    return jsonify({
                        "status": "error",
                        "message": "You do not have permission to add permissions"
                    }), 403

            permission_changes.append((item, existing_permission))

        # Create or update permissions
        for item, existing_permission in permission_changes:
            if existing_permission:
                existing_permission.add_allowed = item["add_allowed"]
                existing_permission.view_allowed = item["view_allowed"]
                existing_permission.update_allowed = item["update_allowed"]
                existing_permission.delete_allowed = item["delete_allowed"]

            else:
                new_permission = Permission(
                    role_id=role_id,
                    page_id=item["page_id"],
                    add_allowed=item["add_allowed"],
                    view_allowed=item["view_allowed"],
                    update_allowed=item["update_allowed"],
                    delete_allowed=item["delete_allowed"]
                )

                db.session.add(new_permission)

        activity = ActivityLog(
            performed_by=user_id,
            action="Update",
            module="Permission Management",
            record_id=role_id,
            description=f"Updated permissions for role: {role.role_name}"
        )

        db.session.add(activity)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Role permissions saved successfully"
        }), 200

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to save duplicate permissions"
        }), 409

    except Exception as e:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to save role permissions",
            "error": str(e)
        }), 500
