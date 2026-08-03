import smtplib
import traceback
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders
from typing import Optional
import os

from app.core.config import settings


def _build_html_email(owner_name: str, lost_item, found_item, match, similarity_pct: int) -> str:
    """Build a rich HTML email body for a match notification."""
    collection = found_item.collection_point or found_item.location or "Contact the finder"
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {{ font-family: 'Segoe UI', Arial, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:0; }}
            .wrapper {{ max-width:600px; margin:30px auto; background:#1e293b; border-radius:16px; overflow:hidden; box-shadow:0 4px 32px rgba(0,0,0,0.4); }}
            .header {{ background:linear-gradient(135deg,#6366f1,#8b5cf6); padding:32px 24px; text-align:center; }}
            .header h1 {{ margin:0; font-size:26px; color:#fff; }}
            .header p {{ margin:8px 0 0; color:rgba(255,255,255,0.8); font-size:14px; }}
            .badge {{ display:inline-block; background:rgba(255,255,255,0.2); color:#fff; border-radius:20px; padding:6px 14px; font-size:13px; margin-top:12px; }}
            .body {{ padding:28px 24px; }}
            .section-title {{ font-size:13px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:.07em; margin-bottom:10px; }}
            .item-card {{ background:#0f172a; border-radius:12px; padding:18px; margin-bottom:18px; border:1px solid #334155; }}
            .item-card h3 {{ margin:0 0 6px; font-size:17px; color:#e2e8f0; }}
            .item-card p {{ margin:4px 0; font-size:14px; color:#94a3b8; }}
            .score-row {{ display:flex; gap:12px; margin:20px 0; }}
            .score-box {{ flex:1; background:#0f172a; border-radius:10px; padding:14px; text-align:center; border:1px solid #334155; }}
            .score-box .val {{ font-size:24px; font-weight:800; color:#6366f1; }}
            .score-box .lbl {{ font-size:11px; color:#64748b; margin-top:4px; }}
            .cta {{ background:linear-gradient(135deg,#6366f1,#8b5cf6); border-radius:10px; padding:18px; text-align:center; margin:20px 0 0; }}
            .cta h3 {{ margin:0 0 8px; color:#fff; font-size:16px; }}
            .cta p {{ margin:0; color:rgba(255,255,255,0.85); font-size:14px; }}
            .footer {{ padding:16px 24px; text-align:center; font-size:12px; color:#475569; border-top:1px solid #1e293b; }}
        </style>
    </head>
    <body>
    <div class="wrapper">
        <div class="header">
            <h1>🎯 Potential Match Found!</h1>
            <p>Your lost item may have been recovered</p>
            <span class="badge">AI Confidence: {similarity_pct}%</span>
        </div>
        <div class="body">
            <p>Hello <strong>{owner_name}</strong>,</p>
            <p>Our AI system has identified a potential match for your lost item. Please review the details below:</p>

            <div class="section-title">Your Lost Item</div>
            <div class="item-card">
                <h3>{lost_item.title}</h3>
                <p>📦 Category: {lost_item.category}</p>
                <p>📍 Lost at: {lost_item.location}</p>
                <p>📝 {lost_item.description[:200]}</p>
            </div>

            <div class="section-title">Matched Found Item</div>
            <div class="item-card">
                <h3>{found_item.title}</h3>
                <p>📦 Category: {found_item.category}</p>
                <p>📍 Found at: {found_item.location}</p>
                <p>📝 {found_item.description[:200]}</p>
            </div>

            <div class="score-row">
                <div class="score-box">
                    <div class="val">{similarity_pct}%</div>
                    <div class="lbl">Overall Match</div>
                </div>
                <div class="score-box">
                    <div class="val">{round((match.text_score or 0)*100)}%</div>
                    <div class="lbl">Text Similarity</div>
                </div>
                <div class="score-box">
                    <div class="val">{round((match.image_score or 0)*100)}%</div>
                    <div class="lbl">Image Similarity</div>
                </div>
            </div>

            <div class="cta">
                <h3>🗺️ Collection Point</h3>
                <p>{collection}</p>
            </div>
        </div>
        <div class="footer">
            AI Lost &amp; Found Assistant &bull; Automated notification — please do not reply.
        </div>
    </div>
    </body>
    </html>
    """


def send_match_notification(
    owner_email: str,
    owner_name: str,
    lost_item,
    found_item,
    match,
) -> bool:
    """
    Send an HTML email notification to the item owner when a match is found.
    Falls back to console logging if SMTP is not configured.
    Returns True if sent successfully, False otherwise.
    """
    similarity_pct = round(match.similarity_score * 100)
    subject = f"🎯 Match Found for Your Lost Item: {lost_item.title} ({similarity_pct}% confidence)"
    html_body = _build_html_email(owner_name, lost_item, found_item, match, similarity_pct)

    # Console fallback when SMTP is not configured
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        print("\n" + "="*60)
        print(f"[EMAIL NOTIFICATION - Console Fallback]")
        print(f"TO:      {owner_email}")
        print(f"SUBJECT: {subject}")
        print(f"Match ID: {match.id} | Score: {similarity_pct}%")
        print(f"Lost Item: {lost_item.title} (ID: {lost_item.id})")
        print(f"Found Item: {found_item.title} (ID: {found_item.id})")
        print(f"Collection: {found_item.collection_point or found_item.location}")
        print("="*60 + "\n")
        return True

    # SMTP send
    try:
        msg = MIMEMultipart("alternative")
        msg["From"] = f"{settings.EMAILS_FROM_NAME} <{settings.EMAILS_FROM_EMAIL}>"
        msg["To"] = owner_email
        msg["Subject"] = subject
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.EMAILS_FROM_EMAIL, owner_email, msg.as_string())
        print(f"[Email] Notification sent to {owner_email} for match {match.id}")
        return True
    except Exception as e:
        print(f"[Email] Failed to send notification: {e}")
        traceback.print_exc()
        return False
