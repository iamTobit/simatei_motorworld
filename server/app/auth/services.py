from flask_jwt_extended import create_access_token
from ..accounts.models import User
from ..extensions import db
from ..common.errors import ConflictError, ForbiddenError, UnauthorizedError
from ..common.email import is_resend_configured, send_verification_email


def register_user(data: dict) -> User:
    from datetime import datetime

    if User.query.filter_by(email=data["email"].lower()).first():
        raise ConflictError("Email already registered")
    opt_in = bool(data.get("marketing_opt_in", False))
    user = User(
        name=data["name"],
        email=data["email"].lower(),
        phone=data.get("phone"),
        role="user",
        email_verified=False,
        marketing_opt_in=opt_in,
        marketing_consent_updated_at=datetime.utcnow() if opt_in else None,
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    if is_resend_configured():
        send_verification_email(user.id, user.email, user.name)
    return user


def authenticate(email: str, password: str) -> User:
    user = User.query.filter_by(email=email.lower()).first()
    if not user or not user.check_password(password):
        raise UnauthorizedError("Invalid credentials")
    if user.is_blocked:
        raise UnauthorizedError("Account blocked")
    if is_resend_configured() and not user.email_verified:
        raise ForbiddenError(
            "Please verify your email address first. Check your inbox for the verification link."
        )
    return user


def google_auth_user(data: dict) -> User:
    import secrets
    import requests
    import jwt

    email = None
    name = None

    credential = data.get("credential")
    access_token = data.get("access_token")
    if access_token:
        try:
            resp = requests.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=5,
            )
            if resp.status_code == 200:
                payload = resp.json()
                email = payload.get("email")
                name = payload.get("name") or payload.get("given_name")
        except Exception:
            pass

    if not email and credential:
        try:
            resp = requests.get(
                "https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": credential},
                timeout=5,
            )
            if resp.status_code == 200:
                payload = resp.json()
                email = payload.get("email")
                name = payload.get("name") or payload.get("given_name")
            else:
                decoded = jwt.decode(credential, options={"verify_signature": False})
                email = decoded.get("email")
                name = decoded.get("name") or decoded.get("given_name")
        except Exception:
            try:
                decoded = jwt.decode(credential, options={"verify_signature": False})
                email = decoded.get("email")
                name = decoded.get("name") or decoded.get("given_name")
            except Exception:
                pass

    if not email and data.get("email"):
        email = data.get("email")
        name = data.get("name") or email.split("@")[0]

    if not email:
        raise UnauthorizedError("Valid Google account information is required")

    email = email.strip().lower()
    user = User.query.filter_by(email=email).first()

    if user:
        if user.is_blocked:
            raise UnauthorizedError("Account blocked")
        changed = False
        if not user.email_verified:
            user.email_verified = True
            changed = True
        if name and (not user.name or user.name == "Google User"):
            user.name = name
            changed = True
        if changed:
            db.session.commit()
        return user

    display_name = name.strip() if name and name.strip() else email.split("@")[0].capitalize()
    random_password = secrets.token_urlsafe(32) + "!A1"

    new_user = User(
        name=display_name,
        email=email,
        phone=data.get("phone"),
        role="user",
        email_verified=True,
    )
    new_user.set_password(random_password)
    db.session.add(new_user)
    db.session.commit()
    return new_user


def issue_token(user: User) -> str:
    return create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role, "email": user.email},
    )