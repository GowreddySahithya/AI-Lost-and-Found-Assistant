from typing import List
from sqlalchemy.orm import Session

from app.models.match import Match
from app.models.item import LostItem


def notify_matches(matches: List[Match], db: Session) -> None:
    """
    For each new or updated match, send an email notification to the lost-item owner
    if the notification hasn't been sent yet.
    """
    from app.email.service import send_match_notification

    for match in matches:
        if match.notification_sent:
            continue

        try:
            # Reload full relationships
            db.refresh(match)
            lost_item = match.lost_item
            found_item = match.found_item
            owner = lost_item.owner

            if not owner or not owner.email:
                continue

            sent = send_match_notification(
                owner_email=owner.email,
                owner_name=owner.full_name,
                lost_item=lost_item,
                found_item=found_item,
                match=match,
            )

            if sent:
                match.notification_sent = True
                db.commit()

        except Exception as e:
            print(f"[Service] Error sending notification for match {match.id}: {e}")
