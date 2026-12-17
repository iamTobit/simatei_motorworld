from flask import Blueprint, request, jsonify
from .schemas import RegisterSchema, LoginSchema, GoogleAuthSchema
from .services import register_user, authenticate, google_auth_user, issue_token
from ..accounts.schemas import UserSchema
from ..common.decorators import login_required

auth_bp = Blueprint("auth", __name__)

register_schema = RegisterSchema()
login_schema = LoginSchema()
google_auth_schema = GoogleAuthSchema()
user_schema = UserSchema()


@auth_bp.post("/register")
def register():
    from ..common.email import is_resend_configured

    data = register_schema.load(request.get_json() or {})
    user = register_user(data)
    requires_verification = is_resend_configured() and not user.email_verified
    token = None if requires_verification else issue_token(user)
    return jsonify(
        user=user_schema.dump(user),
        token=token,
        requires_email_verification=requires_verification,
    ), 201


@auth_bp.post("/login")
def login():
    data = login_schema.load(request.get_json() or {})
    user = authenticate(data["email"], data["password"])
    token = issue_token(user)
    return jsonify(user=user_schema.dump(user), token=token)


@auth_bp.post("/google")
@auth_bp.post("/auth/google")
def google_auth():
    data = google_auth_schema.load(request.get_json() or {})
    user = google_auth_user(data)
    token = issue_token(user)
    return jsonify(user=user_schema.dump(user), token=token)


@auth_bp.post("/logout")
@login_required
def logout():
    # JWT is stateless. If you add a blacklist store, revoke here.
    return jsonify(message="Logged out successfully")


@auth_bp.post("/forgot-password")
def forgot_password():
    # Stub — integrate email sending + token table
    return jsonify(message="If the email exists, a reset link has been sent.")


@auth_bp.post("/reset-password")
def reset_password():
    # Stub — verify token, update password
    return jsonify(message="Password reset stub")


@auth_bp.get("/verify-email")
def verify_email():
    from flask import Response
    from ..accounts.models import User
    from ..common.email import verify_email_token
    from ..extensions import db

    token = (request.args.get("token") or "").strip()
    payload = verify_email_token(token) if token else None
    if not payload:
        if request.accept_mimetypes.best == "application/json":
            return jsonify(error="Invalid or expired verification link"), 400
        return Response(
            "<!doctype html><html><body style='font-family:-apple-system,sans-serif;max-width:520px;margin:60px auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;'>"
            "<h2 style='margin-top:0;color:#DC2626;'>Verification link expired</h2>"
            "<p style='color:#4b5563;'>This verification link is invalid or has expired. Request a new link from the login page.</p>"
            "<p style='margin-top:20px;'><a href='/login' style='display:inline-block;background:#111111;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;'>Go to Sign In</a></p>"
            "</body></html>",
            status=400,
            mimetype="text/html",
        )

    user = User.query.get(payload["uid"])
    if user and user.email.lower() == payload["email"].lower():
        user.email_verified = True
        db.session.commit()

    if request.accept_mimetypes.best == "application/json":
        return jsonify(message="Email verified successfully", verified=True)

    return Response(
        "<!doctype html><html><body style='font-family:-apple-system,sans-serif;max-width:520px;margin:60px auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;'>"
        "<h2 style='margin-top:0;color:#111111;'>Email verified!</h2>"
        "<p style='color:#4b5563;line-height:1.6;'>Your Simatei Motorworld email address is confirmed. You can now sign in to your account.</p>"
        "<p style='margin-top:20px;'><a href='/login' style='display:inline-block;background:#DC2626;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700;'>Sign in to Simatei Motorworld</a></p>"
        "</body></html>",
        status=200,
        mimetype="text/html",
    )


@auth_bp.post("/resend-verification")
def resend_verification():
    from ..accounts.models import User
    from ..common.email import is_resend_configured, send_verification_email

    if not is_resend_configured():
        return jsonify(error="Email delivery is not configured on the server yet."), 503

    email = ((request.get_json() or {}).get("email") or "").strip().lower()
    if not email:
        return jsonify(error="Email address is required"), 400

    user = User.query.filter_by(email=email).first()
    if user and not user.email_verified:
        ok, err = send_verification_email(user.id, user.email, user.name)
        if not ok:
            return jsonify(error=err or "Failed to send verification email"), 502

    return jsonify(message="If an unverified account exists for that email, a fresh verification link has been sent.")