from app.extensions import db

class Permission(db.Model):

    __tablename__ = "permissions"

    # Permission ID
    permission_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    # Role ID (Foreign Key)
    role_id = db.Column(db.Integer, db.ForeignKey("roles.role_id"), nullable=False)
    # Page ID (Foreign Key)
    page_id = db.Column(db.Integer,db.ForeignKey("pages.page_id"), nullable=False)
    # Add permission
    add_allowed = db.Column(db.Boolean, default=False, nullable=False)
    # View permission
    view_allowed = db.Column(db.Boolean, default=False, nullable=False)
    # Update permission
    update_allowed = db.Column(db.Boolean, default=False, nullable=False)
    # Delete permission
    delete_allowed = db.Column(db.Boolean, default=False, nullable=False)

    # Ensure one permission record per role and page
    # __table_args__ - SQLAlchemy property used to define table-level rules
    __table_args__ = (
        db.UniqueConstraint("role_id", "page_id", name="unique_role_page"),
    )