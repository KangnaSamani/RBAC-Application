
from flask import Flask, jsonify

from app.config import Config
from app.extensions import db, migrate, jwt
from app.routes.main_routes import main_bp
from app.models import User, Role, Page, Permission, UserRole, ActivityLog, Notification
from app.routes.auth import auth_bp
from flask_cors import CORS
from app.routes.dashboard import dashboard_bp
from app.routes.user_routes import users_bp
from app.routes.role_routes import roles_bp
from app.seeders.page_seeder import seed_pages
from app.routes.permission_routes import permissions_bp
from app.routes.role_assignment_routes import role_assignments_bp
from app.routes.activity_log_routes import activity_logs_bp
from app.routes.notification_routes import notifications_bp

def create_app():

    # Create Flask application
    app = Flask(__name__)

    # Configure CORS
    CORS(app, origins=["http://localhost:5173"])

    # Load configuration
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    with app.app_context():
        seed_pages()

    # Check whether the JWT belongs to an active user
    @jwt.token_in_blocklist_loader
    def check_if_user_deleted(jwt_header, jwt_payload):

        user_id = int(jwt_payload["sub"])

        user = db.session.get(User, user_id)

        # Reject token if user does not exist or is deleted
        return user is None or user.deleted_at is not None

    # Response when a deleted user's token is rejected
    @jwt.revoked_token_loader
    def revoked_token_response(jwt_header, jwt_payload):
        return jsonify({
            "status": "error",
            "message": "Your account is no longer active. Please contact the administrator."
        }), 401

    # Register Blueprints
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(users_bp, url_prefix="/api/users")
    app.register_blueprint(roles_bp, url_prefix="/api/roles")
    app.register_blueprint(permissions_bp, url_prefix="/api/permissions")
    app.register_blueprint(role_assignments_bp, url_prefix="/api/role-assignments")
    app.register_blueprint(activity_logs_bp, url_prefix="/api/activity-logs")
    app.register_blueprint(notifications_bp, url_prefix="/api/notifications")
    return app
