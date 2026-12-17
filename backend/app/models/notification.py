
from app.extensions import db


class Notification(db.Model):

    __tablename__ = "notifications"

    # Notification ID
    notification_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    # User who receives the notification
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )

    # Notification title
    title = db.Column(db.String(100), nullable=False)

    # Notification message
    message = db.Column(db.String(255), nullable=False)

    # Notification creation time
    created_at = db.Column(
        db.DateTime(timezone=True),
        server_default=db.func.now()
    )