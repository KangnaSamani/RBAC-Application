from app.extensions import db
from app.models import Page

def seed_pages():
    pages = [
        "Dashboard",
        "Notifications",
        "User Management",
        "Role Management",
        "Permission Management",
        "Role Assignment",
        "My Profile",
        "Change Password",
        "Account Settings",
        "Activity Logs",
        "Help & Support"
    ]

    for page_name in pages:
        existing_page = Page.query.filter_by(page_name=page_name).first()

        if not existing_page:
            new_page = Page(page_name=page_name)
            db.session.add(new_page)

    db.session.commit()
    print("Pages seeded successfully!")
