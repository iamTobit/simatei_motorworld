import os
from marshmallow import Schema, fields, validate, validates, ValidationError
from email_validator import EmailNotValidError, validate_email as check_email_deliverable
from ..common.validators import (
    is_valid_phone,
    is_strong_password,
)

DISPOSABLE_EMAIL_DOMAINS = {
    "mailinator.com",
    "guerrillamail.com",
    "guerrillamail.org",
    "guerrillamail.net",
    "tempmail.com",
    "temp-mail.org",
    "10minutemail.com",
    "yopmail.com",
    "throwaway.email",
    "sharklasers.com",
    "trashmail.com",
    "getnada.com",
    "dispostable.com",
    "fakeinbox.com",
    "maildrop.cc",
}


class RegisterSchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    email = fields.Email(required=True)
    phone = fields.Str(allow_none=True)
    password = fields.Str(required=True, load_only=True)
    marketing_opt_in = fields.Bool(load_default=False)

    @validates("email")
    def validate_email_deliverable(self, value, **kwargs):
        addr = (value or "").strip().lower()
        domain = addr.split("@")[-1] if "@" in addr else ""
        if domain in DISPOSABLE_EMAIL_DOMAINS:
            raise ValidationError("Disposable email addresses are not allowed. Please use a real email address.")
        # Skip live DNS MX lookup only in automated test mode
        if os.getenv("FLASK_ENV") == "testing":
            return
        try:
            check_email_deliverable(addr, check_deliverability=True)
        except EmailNotValidError:
            raise ValidationError(
                "That email domain cannot receive mail. Please check for typos and use a valid email address."
            )

    @validates("phone")
    def validate_phone(self, value, **kwargs):
        if value and not is_valid_phone(value):
            raise ValidationError("Invalid phone number format")

    @validates("password")
    def validate_password(self, value, **kwargs):
        if not is_strong_password(value):
            raise ValidationError(
                "Password must be at least 8 chars, include a number and a special character"
            )


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True, load_only=True)


class GoogleAuthSchema(Schema):
    credential = fields.Str(allow_none=True)
    access_token = fields.Str(allow_none=True)
    email = fields.Email(allow_none=True)
    name = fields.Str(allow_none=True)
    google_id = fields.Str(allow_none=True)
    phone = fields.Str(allow_none=True)