from flask import Blueprint

# Create a Blueprint
main_bp = Blueprint("main", __name__)


# Home API
@main_bp.get("/")
def home():
    return {
        "message": "Welcome to AccessControl API",
        "status": "success"
    }