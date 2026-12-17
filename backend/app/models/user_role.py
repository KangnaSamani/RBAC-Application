from app.extensions import db

class UserRole(db.Model):

    __tablename__ = "user_roles"

    # User Role ID
    user_role_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    # User ID (Foreign Key)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    # Role ID (Foreign Key)
    role_id = db.Column(db.Integer, db.ForeignKey("roles.role_id"), nullable=False)
    # Record creation time
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now())
    # Record update time
    updated_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), onupdate=db.func.now())
    # User who created this assignment
    created_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=True)
    # User who last updated this assignment
    updated_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=True)
    # Soft delete timestamp
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True)

    # Ensure the same role is not assigned twice to one user
    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "role_id",
            name="unique_user_role"
        ),
    )
