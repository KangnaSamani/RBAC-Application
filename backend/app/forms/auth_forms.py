from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField
from wtforms.validators import DataRequired, Email, Length

class RegisterForm(FlaskForm):

    # Disable CSRF for our JSON API form
    class Meta:
        csrf = False

    # Full Name
    full_name = StringField(
        "Full Name",
        validators=[
            DataRequired(message="Full name is required"),
            Length(max=100, message="Full name cannot exceed 100 characters")
        ]
    )

    # Email
    email = StringField(
        "Email",
        validators=[
            DataRequired(message="Email is required"),
            Email(message="Please enter a valid email address"),
            Length(max=150, message="Email cannot exceed 150 characters")
        ]
    )

    # Password
    password = PasswordField(
        "Password",
        validators=[
            DataRequired(message="Password is required"),
            Length(min=8, message="Password must contain at least 8 characters")
        ]
    )

    # Login Form
class LoginForm(FlaskForm):

    class Meta:
        csrf = False

    # Email
    email = StringField(
        "Email",
        validators=[
            DataRequired(message="Email is required"),
            Email(message="Please enter a valid email address"),
            Length(max=150, message="Email cannot exceed 150 characters")
        ]
    )

    # Password
    password = PasswordField(
        "Password",
        validators=[
            DataRequired(message="Password is required")
        ]
    )

