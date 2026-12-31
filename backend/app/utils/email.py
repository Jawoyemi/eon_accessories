from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from app.core.config import settings
import httpx
from datetime import datetime
import html
import os

conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=settings.USE_CREDENTIALS,
    VALIDATE_CERTS=settings.VALIDATE_CERTS
)

# Minimalist luxury palette (aligned with Eon Accessories warm silk/bronze identity)
BRAND_ACCENT = "#c2854d"
BRAND_DARK = "#855228"
INK_PRIMARY = "#1c1917"
INK_BODY = "#5c534c"
INK_MUTED = "#91867d"
CANVAS_BG = "#f8f5f1"
SURFACE_WHITE = "#ffffff"
SURFACE_SOFT = "#fbf9f6"
HAIRLINE = "#ece6df"
HAIRLINE_LIGHT = "#f2ede7"

SUPPORT_EMAIL = "support@eonaccessories.shop"
INSTAGRAM_URL = "https://www.instagram.com/eon__accessories"
TIKTOK_URL = "https://www.tiktok.com/@eon__accessories"
FACEBOOK_URL = "https://www.facebook.com/share/1A59GmP5Mg/"
WHATSAPP_URL = "https://wa.me/2347032613369"
COPYRIGHT_YEAR = max(datetime.now().year, 2027)

FONT_SERIF = "Georgia, 'Playfair Display', 'Times New Roman', serif"
FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Helvetica, Arial, sans-serif"


async def deliver_email(message: MessageSchema):
    if settings.MAIL_TRANSPORT.lower() == "resend_api":
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {settings.MAIL_PASSWORD}"},
                json={
                    "from": str(settings.MAIL_FROM),
                    "to": message.recipients,
                    "subject": message.subject,
                    "html": message.body,
                },
            )
            response.raise_for_status()
        return
    await FastMail(conf).send_message(message)


def log_email_action(action: str, email: str, status: str, detail: str = ""):
    log_msg = f"EMAIL_LOG: {action} to {email}: {status} {detail}"
    print(log_msg)
    try:
        log_path = os.path.join(os.getcwd(), "mail_debug.log")
        with open(log_path, "a") as f:
            f.write(f"[{datetime.now()}] {log_msg}\n")
    except Exception as e:
        print(f"FAILED TO WRITE LOG: {e}")


def get_status_badge(text: str):
    safe_text = html.escape(str(text))
    return (
        f'<div style="font-family: {FONT_SANS}; font-size: 10px; font-weight: 600; '
        f'color: {BRAND_ACCENT}; text-transform: uppercase; letter-spacing: 2.6px; '
        f'margin-bottom: 12px;">{safe_text}</div>'
    )


def _safe_url(url: str) -> str:
    if not url:
        return ""
    text = str(url).strip()
    if text.startswith(("http://", "https://")):
        return html.escape(text, quote=True)
    return ""


def _format_today() -> str:
    return datetime.now().strftime("%b %d, %Y")


def _render_accent_rule() -> str:
    return f"""
    <table border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 26px auto 0 auto;">
        <tr>
            <td width="32" height="1" style="background-color: {BRAND_ACCENT}; font-size: 0; line-height: 0;">&nbsp;</td>
        </tr>
    </table>
    """


def _render_meta_strip(left_label: str, left_value: str, right_label: str, right_value: str) -> str:
    return f"""
    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin: 30px 0 28px 0; border-top: 1px solid {HAIRLINE}; border-bottom: 1px solid {HAIRLINE};">
        <tr>
            <td width="50%" valign="top" style="padding: 16px 12px 16px 0;">
                <div style="font-family: {FONT_SANS}; font-size: 10px; font-weight: 600; color: {INK_MUTED}; text-transform: uppercase; letter-spacing: 1.6px; margin-bottom: 5px;">{html.escape(left_label)}</div>
                <div style="font-family: {FONT_SANS}; font-size: 13px; font-weight: 600; color: {INK_PRIMARY}; letter-spacing: 0.2px;">{html.escape(left_value)}</div>
            </td>
            <td width="50%" valign="top" align="right" style="padding: 16px 0 16px 12px;">
                <div style="font-family: {FONT_SANS}; font-size: 10px; font-weight: 600; color: {INK_MUTED}; text-transform: uppercase; letter-spacing: 1.6px; margin-bottom: 5px;">{html.escape(right_label)}</div>
                <div style="font-family: {FONT_SANS}; font-size: 13px; font-weight: 600; color: {INK_PRIMARY}; letter-spacing: 0.2px;">{html.escape(right_value)}</div>
            </td>
        </tr>
    </table>
    """


def _render_thumbnails(items: list) -> str:
    valid_urls = []
    for item in items or []:
        url = _safe_url(item.get("image_url"))
        if url:
            valid_urls.append((url, html.escape(str(item.get("product_name") or "Product"), quote=True)))

    if not valid_urls:
        return ""

    shown = valid_urls[:3]
    remaining = len(items) - len(shown) if len(items) > len(shown) else 0
    cells = ""
    for url, alt in shown:
        cells += f"""
        <td style="padding-right: 10px;">
            <img src="{url}" alt="{alt}" width="52" height="52" style="width: 52px; height: 52px; object-fit: cover; border-radius: 8px; display: block;">
        </td>
        """
    if remaining > 0:
        cells += f"""
        <td width="52" height="52" align="center" valign="middle" style="background-color: {SURFACE_SOFT}; border: 1px solid {HAIRLINE}; color: {INK_BODY}; border-radius: 8px; font-family: {FONT_SANS}; font-size: 12px; font-weight: 600;">
            +{remaining}
        </td>
        """

    return f"""
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 0 22px 0;">
        <tr>{cells}</tr>
    </table>
    """


def _render_order_summary(items: list, total: float, total_label: str = "Total") -> str:
    items = items or []
    thumbs_html = _render_thumbnails(items)

    rows_html = ""
    for idx, item in enumerate(items):
        name = html.escape(str(item.get("product_name") or "Item"))
        price = float(item.get("price") or 0)
        qty = int(item.get("quantity") or 0)
        line_total = price * qty
        size = item.get("size")
        meta_parts = []
        if size:
            meta_parts.append(html.escape(str(size)))
        meta_parts.append(f"Qty {qty}")
        meta_text = " &middot; ".join(meta_parts)
        border_style = f"border-bottom: 1px solid {HAIRLINE_LIGHT};" if idx < len(items) - 1 else ""
        rows_html += f"""
        <tr>
            <td style="padding: 13px 12px 13px 0; {border_style} font-family: {FONT_SANS}; vertical-align: top;">
                <div style="font-size: 14px; font-weight: 500; color: {INK_PRIMARY}; line-height: 1.4;">{name}</div>
                <div style="font-size: 12px; color: {INK_MUTED}; margin-top: 3px;">{meta_text}</div>
            </td>
            <td align="right" style="padding: 13px 0 13px 12px; {border_style} font-family: {FONT_SANS}; font-size: 14px; font-weight: 500; color: {INK_PRIMARY}; white-space: nowrap; vertical-align: top;">
                &#8358;{line_total:,.2f}
            </td>
        </tr>
        """

    table_top_border = f"border-top: 1px solid {HAIRLINE};" if rows_html else ""

    return f"""
    <div style="margin: 0 0 32px 0;">
        {thumbs_html}
        <table width="100%" border="0" cellpadding="0" cellspacing="0">
            {rows_html}
            <tr>
                <td style="padding: 18px 12px 0 0; {table_top_border} font-family: {FONT_SANS}; font-size: 11px; font-weight: 600; color: {INK_MUTED}; text-transform: uppercase; letter-spacing: 1.6px;">
                    {html.escape(total_label)}
                </td>
                <td align="right" style="padding: 16px 0 0 12px; {table_top_border} font-family: {FONT_SERIF}; font-size: 20px; font-weight: 400; color: {INK_PRIMARY}; white-space: nowrap;">
                    &#8358;{float(total or 0):,.2f}
                </td>
            </tr>
        </table>
    </div>
    """


def _render_button(label: str, href: str) -> str:
    safe_href = _safe_url(href) or html.escape(str(settings.FRONTEND_URL), quote=True)
    return f"""
    <table border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 6px auto 0 auto;">
        <tr>
            <td align="center" style="background-color: {INK_PRIMARY}; border-radius: 6px;">
                <a href="{safe_href}" target="_blank" style="display: inline-block; padding: 15px 34px; font-family: {FONT_SANS}; font-size: 11px; font-weight: 600; color: #ffffff; text-decoration: none; letter-spacing: 2px; text-transform: uppercase;">{html.escape(label)}</a>
            </td>
        </tr>
    </table>
    """


def _render_email_shell(
    preheader: str,
    eyebrow: str,
    headline: str,
    intro_html: str,
    body_html: str = "",
    header_link_label: str = "Visit store",
    header_link_url: str = "",
) -> str:
    store_url = _safe_url(settings.FRONTEND_URL) or "#"
    top_link_url = _safe_url(header_link_url) or store_url

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{html.escape(headline)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: {CANVAS_BG}; font-family: {FONT_SANS}; color: {INK_PRIMARY}; -webkit-font-smoothing: antialiased;">
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">{html.escape(preheader)}</div>
    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: {CANVAS_BG};">
        <tr>
            <td align="center" style="padding: 36px 16px 48px 16px;">
                <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 560px;">
                    <tr>
                        <td align="left" valign="middle" style="padding: 0 4px 20px 4px;">
                            <a href="{store_url}" target="_blank" style="text-decoration: none; font-family: {FONT_SERIF}; font-size: 15px; font-weight: 400; color: {INK_PRIMARY}; letter-spacing: 3px; text-transform: uppercase;">Eon</a>
                        </td>
                        <td align="right" valign="middle" style="padding: 0 4px 20px 4px;">
                            <a href="{top_link_url}" target="_blank" style="text-decoration: none; font-family: {FONT_SANS}; font-size: 11px; font-weight: 500; color: {INK_MUTED}; letter-spacing: 0.8px;">{html.escape(header_link_label)}</a>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" style="background-color: {SURFACE_WHITE}; border: 1px solid {HAIRLINE}; border-radius: 16px; padding: 48px 40px;">
                            <div style="text-align: center;">
                                {get_status_badge(eyebrow)}
                                <h1 style="margin: 0 0 16px 0; font-family: {FONT_SERIF}; font-size: 30px; font-weight: 400; line-height: 1.2; color: {INK_PRIMARY}; letter-spacing: -0.2px;">{html.escape(headline)}</h1>
                                <p style="margin: 0 auto; max-width: 410px; font-family: {FONT_SANS}; font-size: 14px; line-height: 1.7; color: {INK_BODY};">{intro_html}</p>
                                {_render_accent_rule()}
                            </div>
                            {body_html}
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" align="center" style="padding: 28px 16px 0 16px;">
                            <p style="margin: 0 0 14px 0; font-family: {FONT_SANS}; font-size: 11px; letter-spacing: 0.6px; color: {INK_MUTED};">
                                <a href="{INSTAGRAM_URL}" target="_blank" style="color: {INK_BODY}; text-decoration: none;">Instagram</a>
                                &nbsp;&nbsp;&middot;&nbsp;&nbsp;
                                <a href="{TIKTOK_URL}" target="_blank" style="color: {INK_BODY}; text-decoration: none;">TikTok</a>
                                &nbsp;&nbsp;&middot;&nbsp;&nbsp;
                                <a href="{FACEBOOK_URL}" target="_blank" style="color: {INK_BODY}; text-decoration: none;">Facebook</a>
                                &nbsp;&nbsp;&middot;&nbsp;&nbsp;
                                <a href="{WHATSAPP_URL}" target="_blank" style="color: {INK_BODY}; text-decoration: none;">WhatsApp</a>
                            </p>
                            <p style="margin: 0 0 8px 0; font-family: {FONT_SANS}; font-size: 11px; line-height: 1.6; color: {INK_MUTED};">
                                Questions? Reply or write to <a href="mailto:{SUPPORT_EMAIL}" style="color: {BRAND_DARK}; text-decoration: none; border-bottom: 1px solid #dfd2c5;">{SUPPORT_EMAIL}</a>
                            </p>
                            <p style="margin: 0; font-family: {FONT_SANS}; font-size: 11px; color: #b0a59c;">
                                &copy; {COPYRIGHT_YEAR} Eon Accessories &middot; Ibadan, Nigeria
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>"""


async def send_reset_email(email: str, code: str):
    safe_code = html.escape(str(code))
    body_html = f"""
    {_render_meta_strip("REQUEST", "Password reset", "EXPIRES IN", "10 minutes")}
    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: {SURFACE_SOFT}; border: 1px solid {HAIRLINE}; border-radius: 10px; margin: 0 0 26px 0;">
        <tr>
            <td align="center" style="padding: 30px 16px;">
                <div style="font-family: {FONT_SANS}; font-size: 10px; font-weight: 600; color: {INK_MUTED}; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px;">Verification code</div>
                <div style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 700; color: {INK_PRIMARY}; letter-spacing: 10px; padding-left: 10px;">{safe_code}</div>
            </td>
        </tr>
    </table>
    <p style="margin: 0; text-align: center; font-family: {FONT_SANS}; font-size: 12px; line-height: 1.6; color: {INK_MUTED};">
        If you didn't request this code, you can safely ignore this email.
    </p>
    """
    body = _render_email_shell(
        preheader=f"Your password reset code is {safe_code}",
        eyebrow="Security",
        headline="Reset your password.",
        intro_html="Use the one-time code below to verify your identity and choose a new password.",
        body_html=body_html,
        header_link_label="Back to store",
    )
    message = MessageSchema(
        subject="Action Required: Password Reset Code",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )

    try:
        log_email_action("SEND_RESET", email, "ATTEMPTING")
        await deliver_email(message)
        log_email_action("SEND_RESET", email, "SUCCESS")
    except Exception as e:
        log_email_action("SEND_RESET", email, "FAILED", str(e))
        print(f"Error sending email: {e}")


async def send_order_confirmation_email(email: str, first_name: str, order_ref: str, total: float, items: list):
    safe_name = html.escape(first_name or "there")
    safe_ref = html.escape(str(order_ref))
    body_html = f"""
    {_render_meta_strip("ORDER NO.", f"#{safe_ref}", "DATE", _format_today())}
    {_render_order_summary(items, total, total_label="Total")}
    {_render_button("View Order", f"{settings.FRONTEND_URL}/orders")}
    """
    body = _render_email_shell(
        preheader=f"We received your order #{safe_ref}",
        eyebrow="Order received",
        headline="We have your order.",
        intro_html=f"Hi {safe_name}, thank you for shopping with us. We'll begin preparing your pieces once payment is verified.",
        body_html=body_html,
        header_link_label="View order",
        header_link_url=f"{settings.FRONTEND_URL}/orders",
    )
    message = MessageSchema(
        subject=f"Order Confirmation: {order_ref}",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )

    try:
        log_email_action("ORDER_CONFIRM", email, "ATTEMPTING", f"ref: {order_ref}")
        await deliver_email(message)
        log_email_action("ORDER_CONFIRM", email, "SUCCESS")
    except Exception as e:
        log_email_action("ORDER_CONFIRM", email, "FAILED", str(e))
        print(f"Error sending email: {e}")


async def send_payment_confirmation_email(email: str, first_name: str, order_ref: str, total: float, items: list):
    safe_name = html.escape(first_name or "there")
    safe_ref = html.escape(str(order_ref))
    body_html = f"""
    {_render_meta_strip("ORDER NO.", f"#{safe_ref}", "DATE", _format_today())}
    {_render_order_summary(items, total, total_label="Total paid")}
    {_render_button("Track Order", f"{settings.FRONTEND_URL}/orders")}
    """
    body = _render_email_shell(
        preheader=f"Payment confirmed for order #{safe_ref}",
        eyebrow="Payment confirmed",
        headline="Thank you for your order.",
        intro_html=f"Hi {safe_name}, your payment is verified and we're carefully packing your pieces. We'll let you know once they ship.",
        body_html=body_html,
        header_link_label="Track order",
        header_link_url=f"{settings.FRONTEND_URL}/orders",
    )
    message = MessageSchema(
        subject=f"Payment Verified: Order {order_ref}",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )

    try:
        log_email_action("PAYMENT_CONFIRM", email, "ATTEMPTING", f"ref: {order_ref}")
        await deliver_email(message)
        log_email_action("PAYMENT_CONFIRM", email, "SUCCESS")
    except Exception as e:
        log_email_action("PAYMENT_CONFIRM", email, "FAILED", str(e))
        print(f"Error sending email: {e}")


async def send_order_shipped_email(email: str, first_name: str, order_ref: str, total: float, items: list):
    safe_name = html.escape(first_name or "there")
    safe_ref = html.escape(str(order_ref))
    body_html = f"""
    {_render_meta_strip("ORDER NO.", f"#{safe_ref}", "STATUS", "In transit")}
    {_render_order_summary(items, total, total_label="Order total")}
    <p style="margin: 0 0 28px 0; text-align: center; font-family: {FONT_SANS}; font-size: 13px; line-height: 1.65; color: {INK_MUTED};">
        Our delivery partner will reach out once your package arrives at your collection point. Please keep your phone line reachable.
    </p>
    {_render_button("View Order", f"{settings.FRONTEND_URL}/orders")}
    """
    body = _render_email_shell(
        preheader=f"Order #{safe_ref} is on its way",
        eyebrow="Dispatched",
        headline="On its way to you.",
        intro_html=f"Hi {safe_name}, your silk and satin essentials have left our studio and are heading to you.",
        body_html=body_html,
        header_link_label="Track order",
        header_link_url=f"{settings.FRONTEND_URL}/orders",
    )
    message = MessageSchema(
        subject=f"Shipped: Order #{order_ref} is on its way",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )
    try:
        log_email_action("ORDER_SHIPPED", email, "ATTEMPTING", f"ref: {order_ref}")
        await deliver_email(message)
        log_email_action("ORDER_SHIPPED", email, "SUCCESS")
    except Exception as e:
        log_email_action("ORDER_SHIPPED", email, "FAILED", str(e))
        print(f"Error sending email: {e}")


async def send_order_delivered_email(email: str, first_name: str, order_ref: str, total: float, items: list):
    safe_name = html.escape(first_name or "there")
    safe_ref = html.escape(str(order_ref))
    body_html = f"""
    {_render_meta_strip("ORDER NO.", f"#{safe_ref}", "STATUS", "Delivered")}
    {_render_order_summary(items, total, total_label="Order total")}
    {_render_button("Leave a Review", f"{settings.FRONTEND_URL}/shop")}
    """
    body = _render_email_shell(
        preheader=f"Order #{safe_ref} has been delivered",
        eyebrow="Delivered",
        headline="Enjoy your pieces.",
        intro_html=f"Hi {safe_name}, your order has arrived. We hope every piece brings quiet comfort to your daily routine.",
        body_html=body_html,
        header_link_label="Shop again",
        header_link_url=f"{settings.FRONTEND_URL}/shop",
    )
    message = MessageSchema(
        subject=f"Delivered: Your order #{order_ref}",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )
    try:
        log_email_action("ORDER_DELIVERED", email, "ATTEMPTING", f"ref: {order_ref}")
        await deliver_email(message)
        log_email_action("ORDER_DELIVERED", email, "SUCCESS")
    except Exception as e:
        log_email_action("ORDER_DELIVERED", email, "FAILED", str(e))
        print(f"Error sending email: {e}")


async def send_welcome_email(email: str, first_name: str):
    safe_name = html.escape(first_name or "there")
    body_html = f"""
    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin: 30px 0 32px 0; border-top: 1px solid {HAIRLINE}; border-bottom: 1px solid {HAIRLINE};">
        <tr>
            <td width="34" valign="top" style="padding: 15px 0; border-bottom: 1px solid {HAIRLINE_LIGHT}; font-family: {FONT_SERIF}; font-size: 12px; color: {BRAND_ACCENT};">01</td>
            <td valign="top" style="padding: 15px 0; border-bottom: 1px solid {HAIRLINE_LIGHT}; font-family: {FONT_SANS}; font-size: 13px; color: {INK_BODY}; line-height: 1.55;">
                <strong style="color: {INK_PRIMARY}; font-weight: 600;">Moisture-locking satin</strong> &mdash; softer mornings, less frizz, fewer tangles.
            </td>
        </tr>
        <tr>
            <td width="34" valign="top" style="padding: 15px 0; border-bottom: 1px solid {HAIRLINE_LIGHT}; font-family: {FONT_SERIF}; font-size: 12px; color: {BRAND_ACCENT};">02</td>
            <td valign="top" style="padding: 15px 0; border-bottom: 1px solid {HAIRLINE_LIGHT}; font-family: {FONT_SANS}; font-size: 13px; color: {INK_BODY}; line-height: 1.55;">
                <strong style="color: {INK_PRIMARY}; font-weight: 600;">Gentle comfort</strong> &mdash; tailored for curls, braids, locs, and silk presses.
            </td>
        </tr>
        <tr>
            <td width="34" valign="top" style="padding: 15px 0; font-family: {FONT_SERIF}; font-size: 12px; color: {BRAND_ACCENT};">03</td>
            <td valign="top" style="padding: 15px 0; font-family: {FONT_SANS}; font-size: 13px; color: {INK_BODY}; line-height: 1.55;">
                <strong style="color: {INK_PRIMARY}; font-weight: 600;">Effortless tracking</strong> &mdash; quiet updates from confirmation to delivery.
            </td>
        </tr>
    </table>
    {_render_button("Explore Collection", f"{settings.FRONTEND_URL}/shop")}
    """
    body = _render_email_shell(
        preheader="Welcome to Eon Accessories",
        eyebrow="Welcome",
        headline=f"Welcome, {safe_name}.",
        intro_html="Thank you for joining Eon Accessories. We craft quiet, lasting silk and satin essentials for everyday hair care.",
        body_html=body_html,
        header_link_label="Explore shop",
        header_link_url=f"{settings.FRONTEND_URL}/shop",
    )
    message = MessageSchema(
        subject="Welcome to Eon Accessories!",
        recipients=[email],
        body=body,
        subtype=MessageType.html
    )
    try:
        log_email_action("WELCOME", email, "ATTEMPTING")
        await deliver_email(message)
        log_email_action("WELCOME", email, "SUCCESS")
    except Exception as e:
        log_email_action("WELCOME", email, "FAILED", str(e))
        print(f"Error sending email: {e}")
