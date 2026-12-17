from app.extensions import db

class Role(db.Model):

    __tablename__ = "roles"

    # Role ID
    role_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    # Role name
    role_name = db.Column(db.String(50), unique=True, nullable=False)
    # Role description
    role_description = db.Column(db.String(255), nullable=True)
    # Role creation time
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now())
    # Role update time
    updated_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), onupdate=db.func.now())
    # User who created the role
    created_by = db.Column(db.Integer, db.ForeignKey ("users.user_id"), nullable=True)
    # User who last updated the role
    updated_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=True)
    # User deleted the role at
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True)