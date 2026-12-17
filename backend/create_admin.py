
import os
from app import create_app
from app.extensions import db
from app.models.user import User
from app.models.role import Role
from app.models.user_role import UserRole
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    full_name = os.getenv("ADMIN_FULL_NAME")
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")

    if not all([full_name, email, password]):
        print("Admin details are missing from .env")
        raise SystemExit(1)

    email = email.strip().lower()

    try:
        # Find Admin role
        admin_role = Role.query.filter_by(
            role_name="Admin",
            deleted_at=None
        ).first()

        if not admin_role:
            print("Admin role not found")
            raise SystemExit(1)

        # Check whether Admin account already exists
        existing_user = User.query.filter_by(email=email).first()

        if existing_user:
            print("An account with this email already exists.")
            raise SystemExit(1)

        # Create Admin user
        admin = User(
            full_name=full_name.strip(),
            email=email,
            password_hash=generate_password_hash(password)
        )

        db.session.add(admin)
        db.session.flush()

        # Assign Admin role
        user_role = UserRole(
            user_id=admin.user_id,
            role_id=admin_role.role_id
        )

        db.session.add(user_role)
        db.session.commit()

        print("Admin account created successfully!")

    except Exception:
        db.session.rollback()
        raise
