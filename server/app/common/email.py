import html
import os
from typing import Optional, Tuple
from urllib.parse import quote
import requests
from flask import current_app
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

RESEND_API_URL = "https://api.resend.com/emails"
UNSUBSCRIBE_SALT = "simatei-marketing-unsubscribe-v1"
VERIFY_EMAIL_SALT = "simatei-email-verify-v1"
DEFAULT_FROM_EMAIL = "Simatei Motorworld <noreply@simateimotorworld.com>"
REPLY_TO_EMAIL = "simateimotorworld@gmail.com"


def is_resend_configured() -> bool:
    return bool((os.getenv("RESEND_API_KEY") or "").strip())


def _serializer() -> URLSafeTimedSerializer:
    secret = current_app.config.get("SECRET_KEY") or os.getenv("SECRET_KEY") or "dev-secret"
    return URLSafeTimedSerializer(secret)


def generate_unsubscribe_token(user_id: int, email: str) -> str:
    return _serializer().dumps({"uid": int(user_id), "email": email.lower()}, salt=UNSUBSCRIBE_SALT)


def verify_unsubscribe_token(token: str, max_age_seconds: int = 60 * 60 * 24 * 365 * 3) -> Optional[dict]:
    try:
        data = _serializer().loads(token, salt=UNSUBSCRIBE_SALT, max_age=max_age_seconds)
        if isinstance(data, dict) and "uid" in data and "email" in data:
            return data
        return None
    except (BadSignature, SignatureExpired):
        return None


def generate_email_verify_token(user_id: int, email: str) -> str:
    return _serializer().dumps({"uid": int(user_id), "email": email.lower()}, salt=VERIFY_EMAIL_SALT)


def verify_email_token(token: str, max_age_seconds: int = 60 * 60 * 24) -> Optional[dict]:
    try:
        data = _serializer().loads(token, salt=VERIFY_EMAIL_SALT, max_age=max_age_seconds)
        if isinstance(data, dict) and "uid" in data and "email" in data:
            return data
        return None
    except (BadSignature, SignatureExpired):
        return None


def send_verification_email(user_id: int, to_email: str, recipient_name: str) -> Tuple[bool, Optional[str]]:
    api_key = (os.getenv("RESEND_API_KEY") or "").strip()
    if not api_key:
        return False, "RESEND_API_KEY is not configured"

    from_email = (os.getenv("RESEND_FROM_EMAIL") or DEFAULT_FROM_EMAIL).strip()
    base_url = (current_app.config.get("APP_BASE_URL") or "https://www.simateimotorworld.com").rstrip("/")
    token = generate_email_verify_token(user_id, to_email)
    verify_url = f"{base_url}/api/verify-email?token={quote(token)}"
    safe_name = html.escape(recipient_name or "there")
    safe_url = html.escape(verify_url)

    html_body = f"""<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#F6F7F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#111111;padding:20px 28px;">
                <span style="color:#FFFFFF;font-size:18px;font-weight:800;">SIMATEI MOTORWORLD</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 12px;font-size:14px;color:#4B5563;">Hi {safe_name},</p>
                <h1 style="margin:0 0 14px;font-size:21px;color:#111111;">Verify your email address</h1>
                <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#374151;">
                  Click the button below to confirm your email address and activate your Simatei Motorworld account. This link expires in 24 hours.
                </p>
                <a href="{safe_url}" style="display:inline-block;background:#DC2626;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:8px;">
                  Verify Email Address
                </a>
                <p style="margin:22px 0 0;font-size:12px;color:#6B7280;">
                  If you didn&apos;t create an account on Simatei Motorworld, you can safely ignore this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>"""

    text_body = (
        f"Hi {recipient_name or 'there'},\n\n"
        f"Verify your Simatei Motorworld email address by opening this link (valid for 24 hours):\n"
        f"{verify_url}\n\n"
        f"If you did not create this account, you can ignore this email.\n"
    )

    try:
        resp = requests.post(
            RESEND_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": from_email,
                "to": [to_email],
                "reply_to": REPLY_TO_EMAIL,
                "subject": "Verify your email — Simatei Motorworld",
                "html": html_body,
                "text": text_body,
            },
            timeout=15,
        )
        if 200 <= resp.status_code < 300:
            return True, None
        return False, f"Resend error {resp.status_code}: {resp.text[:200]}"
    except Exception as exc:
        return False, str(exc)


def build_marketing_html(
    recipient_name: str,
    headline: str,
    message: str,
    unsubscribe_url: str,
    cta_label: Optional[str] = None,
    cta_url: Optional[str] = None,
) -> str:
    safe_name = html.escape(recipient_name or "Valued Customer")
    safe_headline = html.escape(headline)
    safe_body = "<br />".join(html.escape(line) for line in message.strip().splitlines())
    safe_unsub = html.escape(unsubscribe_url)

    cta_block = ""
    if cta_label and cta_url:
        safe_cta_label = html.escape(cta_label.strip())
        safe_cta_url = html.escape(cta_url.strip())
        cta_block = (
            f'<div style="margin:24px 0;">'
            f'<a href="{safe_cta_url}" style="display:inline-block;background:#DC2626;color:#FFFFFF;'
            f'text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:8px;">'
            f'{safe_cta_label}</a></div>'
        )

    return f"""<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#F6F7F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#111111;padding:20px 28px;">
                <span style="color:#FFFFFF;font-size:18px;font-weight:800;letter-spacing:-0.02em;">SIMATEI MOTORWORLD</span>
                <span style="display:block;color:#D1D5DB;font-size:12px;margin-top:4px;">Verified Vehicles in Kenya · Nairobi &amp; Eldoret</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 12px;font-size:14px;color:#4B5563;">Hi {safe_name},</p>
                <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#111111;">{safe_headline}</h1>
                <div style="font-size:15px;line-height:1.65;color:#374151;">{safe_body}</div>
                {cta_block}
              </td>
            </tr>
            <tr>
              <td style="background:#F9FAFB;border-top:1px solid #E5E7EB;padding:18px 28px;font-size:12px;line-height:1.6;color:#6B7280;">
                <p style="margin:0 0 8px;">
                  You are receiving this message because you opted in to Simatei Motorworld vehicle arrivals and financing offers.
                </p>
                <p style="margin:0;">
                  Opt out anytime at no cost:
                  <a href="{safe_unsub}" style="color:#DC2626;font-weight:600;">Unsubscribe in 1 click</a>
                  or reply to <a href="mailto:{REPLY_TO_EMAIL}" style="color:#111111;">{REPLY_TO_EMAIL}</a>
                  (Kenya Data Protection Act, 2019 — Section 37).
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>"""


def send_marketing_email(
    user_id: int,
    to_email: str,
    recipient_name: str,
    subject: str,
    headline: str,
    message: str,
    cta_label: Optional[str] = None,
    cta_url: Optional[str] = None,
) -> Tuple[bool, Optional[str]]:
    api_key = (os.getenv("RESEND_API_KEY") or "").strip()
    if not api_key:
        return False, "RESEND_API_KEY is not configured"

    from_email = (os.getenv("RESEND_FROM_EMAIL") or DEFAULT_FROM_EMAIL).strip()
    base_url = (current_app.config.get("APP_BASE_URL") or "https://www.simateimotorworld.com").rstrip("/")
    token = generate_unsubscribe_token(user_id, to_email)
    unsubscribe_url = f"{base_url}/api/marketing/unsubscribe?token={quote(token)}"

    html_body = build_marketing_html(
        recipient_name=recipient_name,
        headline=headline,
        message=message,
        unsubscribe_url=unsubscribe_url,
        cta_label=cta_label,
        cta_url=cta_url,
    )

    text_body = (
        f"Hi {recipient_name or 'Valued Customer'},\n\n"
        f"{headline}\n\n"
        f"{message.strip()}\n\n"
        f"---\n"
        f"To opt out of promotional emails at no cost (Kenya DPA Section 37), "
        f"visit: {unsubscribe_url} or reply to {REPLY_TO_EMAIL}.\n"
    )

    try:
        resp = requests.post(
            RESEND_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": from_email,
                "to": [to_email],
                "reply_to": REPLY_TO_EMAIL,
                "subject": subject.strip(),
                "html": html_body,
                "text": text_body,
                "headers": {
                    "List-Unsubscribe": f"<{unsubscribe_url}>, <mailto:{REPLY_TO_EMAIL}?subject=Unsubscribe>",
                    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
                },
            },
            timeout=15,
        )
        if 200 <= resp.status_code < 300:
            return True, None
        return False, f"Resend error {resp.status_code}: {resp.text[:200]}"
    except Exception as exc:
        return False, str(exc)
