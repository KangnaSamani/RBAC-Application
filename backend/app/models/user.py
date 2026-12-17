from app.extensions import db

class User(db.Model):

    __tablename__ = "users"

    # User ID
    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    # Full name
    full_name = db.Column(db.String(100), nullable=False)
    # Email
    email = db.Column(db.String(150), unique=True, nullable=False)
    # Hashed password
    password_hash = db.Column(db.String(255), nullable=False)
    # Account creation time
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now())
    # Account update time
    updated_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), onupdate=db.func.now())
    deleted_at = db.Column(db.DateTime, nullable=True)