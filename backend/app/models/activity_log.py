from app.extensions import db

class ActivityLog(db.Model):

    __tablename__ = "activity_logs"

    # Activity Log ID
    activity_log_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    # User who performed the action
    performed_by = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=True
    )

    # Action performed
    action = db.Column(db.String(50), nullable=False)

    # Module where the action occurred
    module = db.Column(db.String(100), nullable=False)

    # ID of the affected record
    record_id = db.Column(db.Integer, nullable=True)

    # Activity description
    description = db.Column(db.String(255), nullable=True)

    # Activity creation time
    created_at = db.Column(
        db.DateTime(timezone=True),
        server_default=db.func.now()
    )
