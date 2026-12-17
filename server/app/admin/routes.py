from flask import Blueprint, jsonify, request
from .services import dashboard_stats, popular_cars, all_enquiries, all_test_drives
from ..common.decorators import role_required

admin_bp = Blueprint("admin", __name__)


@admin_bp.get("/admin/analytics")
@role_required("admin")
def analytics():
    return jsonify(dashboard_stats())


@admin_bp.get("/admin/cars/popular")
@role_required("admin")
def popular():
    return jsonify(popular_cars())


@admin_bp.get("/admin/enquiries")
@role_required("admin")
def enquiries():
    page = request.args.get('page', default=1, type=int)
    limit = request.args.get('limit', default=20, type=int)
    
    data = all_enquiries(page=page, limit=limit)
    
    return jsonify(data)
    
    
@admin_bp.get("/admin/test-drives")
@role_required("admin")
def test_drives():
    page = request.args.get('page', default=1, type=int)
    limit = request.args.get('limit', default=20, type=int)

    data = all_test_drives(page=page, limit=limit)
    
    return jsonify(data)


@admin_bp.route("/marketing/unsubscribe", methods=["GET", "POST"])
def marketing_unsubscribe():
    from datetime import datetime
    from flask import Response
    from ..accounts.models import User
    from ..common.email import verify_unsubscribe_token
    from ..extensions import db

    token = (request.args.get("token") or (request.get_json(silent=True) or {}).get("token") or "").strip()
    payload = verify_unsubscribe_token(token) if token else None
    if not payload:
        if request.accept_mimetypes.best == "application/json":
            return jsonify(error="Invalid or expired unsubscribe link"), 400
        return Response(
            "<!doctype html><html><body style='font-family:sans-serif;max-width:520px;margin:60px auto;padding:0 20px;'>"
            "<h2>Invalid or expired link</h2><p>Please sign in to your Simatei Motorworld account or email "
            "<a href='mailto:simateimotorworld@gmail.com'>simateimotorworld@gmail.com</a> to opt out.</p></body></html>",
            status=400,
            mimetype="text/html",
        )

    user = User.query.get(payload["uid"])
    if user and user.email.lower() == payload["email"].lower():
        user.marketing_opt_in = False
        user.marketing_consent_updated_at = datetime.utcnow()
        db.session.commit()

    if request.accept_mimetypes.best == "application/json":
        return jsonify(message="You have been unsubscribed from promotional emails.", unsubscribed=True)

    return Response(
        "<!doctype html><html><body style='font-family:-apple-system,sans-serif;max-width:520px;margin:60px auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;'>"
        "<h2 style='margin-top:0;color:#111111;'>You&apos;re unsubscribed</h2>"
        "<p style='color:#4b5563;line-height:1.6;'>You have been removed from Simatei Motorworld promotional emails "
        "immediately, in accordance with Section 37 of the Kenya Data Protection Act, 2019.</p>"
        "<p style='margin-top:20px;'><a href='/' style='display:inline-block;background:#111111;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;'>Return to Simatei Motorworld</a></p>"
        "</body></html>",
        status=200,
        mimetype="text/html",
    )


@admin_bp.get("/admin/marketing/subscribers")
@role_required("admin")
def marketing_subscribers():
    from ..accounts.models import User
    from ..common.email import is_resend_configured

    opted_in_users = (
        User.query.filter_by(marketing_opt_in=True, is_blocked=False)
        .order_by(User.marketing_consent_updated_at.desc().nullslast(), User.created_at.desc())
        .all()
    )
    total_users = User.query.filter_by(is_blocked=False).count()
    return jsonify(
        resend_configured=is_resend_configured(),
        total_users=total_users,
        opted_in_count=len(opted_in_users),
        subscribers=[
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "marketing_consent_updated_at": (
                    u.marketing_consent_updated_at.isoformat()
                    if u.marketing_consent_updated_at
                    else None
                ),
            }
            for u in opted_in_users
        ],
    )


@admin_bp.post("/admin/marketing/broadcast")
@role_required("admin")
def marketing_broadcast():
    from ..accounts.models import User
    from ..common.email import is_resend_configured, send_marketing_email

    body = request.get_json() or {}
    subject = (body.get("subject") or "").strip()
    headline = (body.get("headline") or "").strip()
    message = (body.get("message") or "").strip()
    cta_label = (body.get("cta_label") or "").strip() or None
    cta_url = (body.get("cta_url") or "").strip() or None

    if len(subject) < 3 or len(headline) < 3 or len(message) < 10:
        return jsonify(
            error="Subject, headline, and message (at least 10 characters) are required."
        ), 400

    if not is_resend_configured():
        return jsonify(
            error="RESEND_API_KEY is not configured on the server yet. Add it in Railway Variables to send emails."
        ), 503

    recipients = (
        User.query.filter_by(marketing_opt_in=True, is_blocked=False)
        .order_by(User.id.asc())
        .all()
    )
    if not recipients:
        return jsonify(
            message="No opted-in subscribers to send to.",
            sent=0,
            failed=0,
            total_opted_in=0,
            errors=[],
        )

    sent = 0
    failed = 0
    errors = []
    for u in recipients:
        ok, err = send_marketing_email(
            user_id=u.id,
            to_email=u.email,
            recipient_name=u.name,
            subject=subject,
            headline=headline,
            message=message,
            cta_label=cta_label,
            cta_url=cta_url,
        )
        if ok:
            sent += 1
        else:
            failed += 1
            if err and len(errors) < 5:
                errors.append(f"{u.email}: {err}")

    return jsonify(
        message=f"Campaign processed: {sent} sent, {failed} failed.",
        sent=sent,
        failed=failed,
        total_opted_in=len(recipients),
        errors=errors,
    )