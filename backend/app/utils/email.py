from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from app.core.config import settings
import httpx
from pathlib import Path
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
            from datetime import datetime
            f.write(f"[{datetime.now()}] {log_msg}\n")
    except Exception as e:
        print(f"FAILED TO WRITE LOG: {e}")

# Helper for a premium branded badge
def get_status_badge(text: str):
    return f"""
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 25px auto;">
        <tr>
            <td align="center" style="border: 1.5px solid #c2854d; border-radius: 50px; padding: 8px 24px;">
                <span style="color: #c2854d; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; font-family: 'Inter', sans-serif;">{text}</span>
            </td>
        </tr>
    </table>
    """

async def send_reset_email(email: str, code: str):
    body = f"""
    <html>
        <body style="font-family: 'Inter', sans-serif; background-color: #fcfcfc; margin: 0; padding: 0;">
            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fcfcfc; padding: 40px 10px;">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; border: 1px solid #f0f0f0; box-shadow: 0 10px 30px rgba(0,0,0,0.05); overflow: hidden;">
                            <tr>
                                <td align="center" style="background-color: #c2854d; padding: 35px 20px;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 4px; text-transform: uppercase; font-weight: 800;">Eon Accessories</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 50px 40px; text-align: center;">
                                    {get_status_badge("Security Code")}
                                    <h2 style="color: #1a1a1a; margin-top: 0; font-size: 24px; font-weight: 800;">Verify Identity</h2>
                                    <p style="color: #666; font-size: 16px; line-height: 1.6;">Use the code below to complete your password reset request:</p>
                                    
                                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                        <tr>
                                            <td align="center" style="background-color: #fdf8f4; border: 2px dashed #f4dbcf; padding: 40px; border-radius: 16px;">
                                                <h1 style="color: #c2854d; letter-spacing: 15px; margin: 0; font-size: 48px; font-weight: 900;">{code}</h1>
                                            </td>
                                        </tr>
                                    </table>
                                    
                                    <p style="color: #888; font-size: 14px;">This code is valid for 10 minutes.</p>
                                    <div style="border-top: 1px solid #eee; margin: 40px 0;"></div>
                                    <p style="color: #999; font-size: 12px; margin: 0;">If you didn't request this, no further action is required.</p>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="background-color: #fafafa; padding: 30px; border-top: 1px solid #f0f0f0;">
                                    <p style="margin: 0; color: #bbb; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">&copy; 2025 Eon Accessories. All rights reserved.</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """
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
    items_html = ""
    for item in items:
        price = item.get('price', 0)
        quantity = item.get('quantity', 0)
        total_item = price * quantity
        size_str = f'<span style="color: #888; font-size: 13px;">Size: {item.get("size")}</span>' if item.get('size') else ""
        img_url = item.get('image_url') or "https://via.placeholder.com/100"
        
        items_html += f"""
        <tr style="border-bottom: 1px solid #f0f0f0;">
            <td style="padding: 15px 0; width: 60px;">
                <img src="{img_url}" alt="{item.get('product_name')}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px; border: 1px solid #eee;">
            </td>
            <td style="padding: 15px 10px;">
                <div style="font-weight: 700; color: #333; font-size: 15px;">{item.get('product_name')}</div>
                {size_str}
                <div style="color: #888; font-size: 12px; margin-top: 4px;">₦{price:,.2f} x {quantity}</div>
            </td>
            <td style="padding: 15px 0; text-align: right; font-weight: 700; color: #333; font-size: 16px;">
                ₦{total_item:,.2f}
            </td>
        </tr>
        """

    body = f"""
    <html>
        <body style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background-color: #fcfcfc; margin: 0; padding: 0;">
            <div style="max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid #f0f0f0;">
                <div style="background: #c2854d; padding: 50px 20px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 32px; letter-spacing: 4px; text-transform: uppercase;">Eon Accessories</h1>
                </div>
                
                <div style="padding: 40px; text-align: center;">
                    {get_status_badge("Order Received")}
                    <h2 style="margin: 0 0 15px 0; color: #1a1a1a; font-size: 26px; font-weight: 800;">Confirmation</h2>
                    <p style="color: #666; font-size: 16px; margin-bottom: 40px;">Hi {first_name}, we've received your order and are preparing for verification.</p>

                    <div style="text-align: left; background-color: #fdf8f4; border: 1px solid #f4dbcf; border-radius: 16px; padding: 30px; margin-bottom: 30px;">
                        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #f4dbcf; padding-bottom: 15px; margin-bottom: 15px;">
                            <span style="color: #c2854d; font-weight: 700; font-size: 12px; text-transform: uppercase;">Reference</span>
                            <span style="color: #333; font-weight: 800;">#{order_ref}</span>
                        </div>
                        
                        <table style="width: 100%; border-collapse: collapse;">
                            {items_html}
                        </table>

                        <div style="margin-top: 25px; display: flex; justify-content: flex-end; align-items: center; border-top: 2px solid #f4dbcf; padding-top: 20px;">
                            <div style="text-align: right;">
                                <div style="color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Total Amount</div>
                                <div style="color: #c2854d; font-size: 28px; font-weight: 900; margin-top: 5px;">₦{total:,.2f}</div>
                            </div>
                        </div>
                    </div>

                    <div style="text-align: center; margin-bottom: 30px;">
                        <a href="{settings.FRONTEND_URL}/orders" style="display: inline-block; background: #c2854d; color: white; padding: 18px 35px; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">View My Order</a>
                    </div>

                    <div style="text-align: center; background: #fafafa; border-radius: 12px; padding: 20px; border: 1px solid #eee;">
                        <p style="color: #777; font-size: 14px; margin: 0;">Once your payment is successful, your order will be processed immediately.</p>
                    </div>
                </div>

                <div style="background-color: #fafafa; padding: 30px 40px; text-align: center; border-top: 1px solid #f0f0f0;">
                    <p style="margin: 0; color: #999; font-size: 12px;">&copy; 2025 Eon Accessories. All rights reserved.</p>
                </div>
            </div>
        </body>
    </html>
    """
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
    items_html = ""
    for item in items:
        price = item.get('price', 0)
        quantity = item.get('quantity', 0)
        total_item = price * quantity
        size_str = f'<div style="color: #888; font-size: 12px; margin-top: 2px;">Size: {item.get("size")}</div>' if item.get('size') else ""
        img_url = item.get('image_url') or "https://via.placeholder.com/100"
        
        items_html += f"""
        <tr>
            <td style="padding: 20px 0; border-bottom: 1px solid #f0f0f0; vertical-align: middle;" width="70">
                <img src="{img_url}" width="60" height="60" style="width: 60px; height: 60px; object-fit: cover; border-radius: 12px; border: 1px solid #eee; display: block;">
            </td>
            <td style="padding: 20px 15px; border-bottom: 1px solid #f0f0f0; vertical-align: middle;">
                <div style="font-weight: 700; color: #1a1a1a; font-size: 15px;">{item.get('product_name')}</div>
                {size_str}
                <div style="color: #888; font-size: 12px;">₦{price:,.2f} x {quantity}</div>
            </td>
            <td align="right" style="padding: 20px 0; border-bottom: 1px solid #f0f0f0; vertical-align: middle; font-weight: 700; color: #1a1a1a; font-size: 16px;">
                ₦{total_item:,.2f}
            </td>
        </tr>
        """

    body = f"""
    <html>
        <body style="font-family: 'Inter', sans-serif; background-color: #fcfcfc; margin: 0; padding: 0;">
            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fcfcfc; padding: 40px 10px;">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; border: 1px solid #f0f0f0; box-shadow: 0 10px 40px rgba(0,0,0,0.06);">
                            <tr>
                                <td align="center" style="background-color: #c2854d; padding: 50px 20px;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; letter-spacing: 5px; text-transform: uppercase; font-weight: 800;">Eon Accessories</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 50px 40px;">
                                    {get_status_badge("Order Confirmed")}
                                    <h2 style="margin: 0 0 15px 0; color: #1a1a1a; font-size: 28px; font-weight: 800; text-align: center;">Thank You!</h2>
                                    <p style="color: #666; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 40px;">Hi {first_name}, your order <strong style="color: #1a1a1a;">#{order_ref}</strong> has been confirmed. We're now preparing your items with care.</p>
                                    
                                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fdf8f4; border: 1px solid #f4dbcf; border-radius: 16px; padding: 30px;">
                                        <tr>
                                            <td>
                                                <h4 style="margin: 0 0 15px 0; color: #c2854d; text-transform: uppercase; font-size: 11px; letter-spacing: 2px; font-weight: 800;">Receipt Summary</h4>
                                                <table width="100%" border="0" cellpadding="0" cellspacing="0">
                                                    {items_html}
                                                    <tr>
                                                        <td colspan="2" align="right" style="padding-top: 30px;">
                                                            <span style="color: #888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Total Amount Paid</span>
                                                        </td>
                                                        <td align="right" style="padding-top: 30px;">
                                                            <div style="color: #c2854d; font-size: 28px; font-weight: 900;">₦{total:,.2f}</div>
                                                        </td>
                                                    </tr>
                                                </table>
                                            </td>
                                        </tr>
                                    </table>
                                    
                                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-top: 40px;">
                                        <tr>
                                            <td align="center">
                                                <a href="{settings.FRONTEND_URL}/orders" style="display: inline-block; background-color: #c2854d; color: #ffffff; padding: 20px 40px; border-radius: 14px; text-decoration: none; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; box-shadow: 0 5px 20px rgba(194, 133, 77, 0.3);">Track Your Order</a>
                                            </td>
                                        </tr>
                                    </table>
                                    
                                    <div style="margin-top: 40px; background-color: #fafafa; border-radius: 12px; padding: 20px; border: 1px solid #eee; text-align: center;">
                                        <p style="color: #888; font-size: 14px; margin: 0;">We'll notify you as soon as your package is dispatched.</p>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="background-color: #fafafa; padding: 35px 20px; border-top: 1px solid #f0f0f0;">
                                    <p style="margin: 0; color: #bbb; font-size: 12px; font-weight: 500;">Defined by Elegance. Eon Accessories.</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """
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
    body = f"""
    <html>
        <body style="font-family: 'Inter', sans-serif; background-color: #fcfcfc; margin: 0; padding: 0;">
            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fcfcfc; padding: 40px 10px;">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; border: 1px solid #f0f0f0; box-shadow: 0 10px 40px rgba(0,0,0,0.06);">
                            <tr>
                                <td align="center" style="background-color: #c2854d; padding: 45px 20px;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 5px; text-transform: uppercase;">Eon Accessories</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 50px 40px; text-align: center;">
                                    {get_status_badge("Order Dispatched")}
                                    <h2 style="margin: 0 0 15px 0; color: #1a1a1a; font-size: 28px; font-weight: 800;">On Its Way!</h2>
                                    <p style="color: #666; font-size: 17px; line-height: 1.6; margin-bottom: 40px;">Hi {first_name}, exciting news! Your order <strong style="color: #1a1a1a;">#{order_ref}</strong> has been shipped and is heading to your pick-up point.</p>
                                    
                                    <div style="background-color: #fdf8f4; border: 1px solid #f4dbcf; border-radius: 16px; padding: 30px; text-align: left; margin-bottom: 40px;">
                                        <p style="margin: 0 0 10px 0; color: #c2854d; font-weight: 800; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">What Happens Next?</p>
                                        <p style="margin: 0; color: #555; font-size: 15px; line-height: 1.6;">Our logistics partner will call or text you once the package arrives at your city's collection center. Please keep your line reachable.</p>
                                    </div>

                                    <a href="{settings.FRONTEND_URL}/orders" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 18px 35px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">View Order Status</a>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="background-color: #fafafa; padding: 30px; border-top: 1px solid #f0f0f0;">
                                    <p style="margin: 0; color: #aaa; font-size: 11px;">Eon Accessories &bull; Quality Silk & Satin Protection</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """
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
    body = f"""
    <html>
        <body style="font-family: 'Inter', sans-serif; background-color: #fcfcfc; margin: 0; padding: 0;">
            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fcfcfc; padding: 40px 10px;">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; border: 1px solid #f0f0f0; box-shadow: 0 10px 40px rgba(0,0,0,0.06);">
                            <tr>
                                <td align="center" style="background-color: #c2854d; padding: 45px 20px;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 5px; text-transform: uppercase;">Eon Accessories</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 50px 40px; text-align: center;">
                                    {get_status_badge("Delivered")}
                                    <h2 style="margin: 0 0 15px 0; color: #1a1a1a; font-size: 28px; font-weight: 800;">Enjoy Your Purchase!</h2>
                                    <p style="color: #666; font-size: 17px; line-height: 1.6; margin-bottom: 25px;">Hi {first_name}, your order <strong style="color: #1a1a1a;">#{order_ref}</strong> has been successfully delivered.</p>
                                    <p style="color: #777; font-size: 15px; margin-bottom: 40px;">We hope you love your new accessories. They were crafted to add a touch of luxury to your hair care routine.</p>
                                    
                                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 40px;">
                                        <tr>
                                            <td align="center">
                                                <a href="{settings.FRONTEND_URL}/shop" style="display: inline-block; background-color: #c2854d; color: #ffffff; padding: 18px 35px; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 13px; text-transform: uppercase;">Review your items</a>
                                            </td>
                                        </tr>
                                    </table>

                                    <div style="border-top: 1px solid #eee; padding-top: 30px;">
                                        <p style="margin: 0; color: #999; font-size: 13px;">Follow us on Instagram <strong>@eon__accessories</strong> for care tips!</p>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="background-color: #fafafa; padding: 30px; border-top: 1px solid #f0f0f0;">
                                    <p style="margin: 0; color: #aaa; font-size: 11px;">Crafted for Perfection. Eon Accessories.</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """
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
    body = f"""
    <html>
        <body style="font-family: 'Inter', sans-serif; background-color: #fcfcfc; margin: 0; padding: 0;">
            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #fcfcfc; padding: 40px 10px;">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; border: 1px solid #f0f0f0; box-shadow: 0 10px 40px rgba(0,0,0,0.06); overflow: hidden;">
                            <tr>
                                <td align="center" style="background-color: #c2854d; padding: 45px 20px;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 5px; text-transform: uppercase;">Eon Accessories</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 50px 40px; text-align: center;">
                                    {get_status_badge("Welcome")}
                                    <h2 style="margin: 0 0 15px 0; color: #1a1a1a; font-size: 28px; font-weight: 800;">Welcome to Eon, {safe_name}!</h2>
                                    <p style="color: #666; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Thank you for creating an account with us. We're thrilled to have you here.</p>
                                    <p style="color: #777; font-size: 15px; line-height: 1.6; margin-bottom: 35px;">Explore our curated collection of luxury hair accessories crafted to elevate your everyday routine.</p>

                                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 40px;">
                                        <tr>
                                            <td align="center">
                                                <a href="{settings.FRONTEND_URL}/shop" style="display: inline-block; background-color: #c2854d; color: #ffffff; padding: 18px 35px; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Start Shopping</a>
                                            </td>
                                        </tr>
                                    </table>

                                    <div style="border-top: 1px solid #eee; padding-top: 30px;">
                                        <p style="margin: 0; color: #999; font-size: 13px;">Follow us on Instagram <strong>@eon__accessories</strong> for new drops and care tips!</p>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="background-color: #fafafa; padding: 30px; border-top: 1px solid #f0f0f0;">
                                    <p style="margin: 0; color: #bbb; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">&copy; {datetime.now().year} Eon Accessories. All rights reserved.</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """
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
