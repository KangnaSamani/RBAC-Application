from app.extensions import db

class Page(db.Model):

    __tablename__ = "pages"

    # Page ID
    page_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    # Page name
    page_name = db.Column(db.String(100), unique=True, nullable=False)
    # Page creation time
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now())
    # Page update time
    updated_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), onupdate=db.func.now())
    # User who created the page
    created_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=True)
    # User who last updated the page
    updated_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=True)
    # Page deletion time (Soft Delete)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True)