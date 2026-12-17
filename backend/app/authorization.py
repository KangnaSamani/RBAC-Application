
from app.extensions import db
from app.models import User, Role, UserRole, Page, Permission


def has_permission(user_id, page_name, action):

    # Check whether the requested action is valid
    allowed_actions = ["add", "view", "update", "delete"]

    if action not in allowed_actions:
        return False

    # Convert JWT user ID from string to integer
    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return False

    # Check whether the user exists and is active
    user = User.query.filter(
        User.user_id == user_id,
        User.deleted_at.is_(None)
    ).first()

    if not user:
        return False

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

    # Find the requested application page
    page = Page.query.filter(
        Page.page_name.ilike(page_name),
        Page.deleted_at.is_(None)
    ).first()

    if not page:
        return False

    # Get IDs of all active roles assigned to the user
    role_ids = [role.role_id for role in assigned_roles]

    if not role_ids:
        return False

    # Check whether any assigned role allows this action
    permission_field = f"{action}_allowed"

    permission = Permission.query.filter(
        Permission.role_id.in_(role_ids),
        Permission.page_id == page.page_id,
        getattr(Permission, permission_field).is_(True)
    ).first()

    return permission is not None
