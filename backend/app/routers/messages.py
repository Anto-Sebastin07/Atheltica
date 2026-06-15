from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_, func, or_
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.message import Message
from app.models.user import User

router = APIRouter(prefix="/messages", tags=["Messages"])


def serialize_message(msg: Message) -> dict:
    return {
        "message_id": str(msg.message_id),
        "sender_id": str(msg.sender_id),
        "receiver_id": str(msg.receiver_id),
        "content": msg.content,
        "timestamp": msg.timestamp.isoformat() if msg.timestamp else None,
        "read_status": msg.read_status,
    }


@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    messages = (
        db.query(Message)
        .filter(or_(Message.sender_id == current_user.user_id, Message.receiver_id == current_user.user_id))
        .order_by(Message.timestamp.desc())
        .all()
    )

    by_partner: dict[str, dict] = {}
    for msg in messages:
        partner_id = msg.receiver_id if msg.sender_id == current_user.user_id else msg.sender_id
        key = str(partner_id)
        if key in by_partner:
            continue

        partner = db.query(User).filter(User.user_id == partner_id).first()
        unread_count = (
            db.query(func.count(Message.message_id))
            .filter(
                Message.sender_id == partner_id,
                Message.receiver_id == current_user.user_id,
                Message.read_status.is_(False),
            )
            .scalar()
        )
        by_partner[key] = {
            "partner_id": key,
            "partner_name": partner.name if partner else "Unknown",
            "partner_photo": partner.profile_photo if partner else None,
            "last_message": msg.content,
            "last_timestamp": msg.timestamp.isoformat() if msg.timestamp else None,
            "unread_count": int(unread_count or 0),
        }

    return list(by_partner.values())


@router.get("/{partner_id}")
def get_thread(partner_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        partner_uuid = UUID(partner_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid partner ID")

    thread = (
        db.query(Message)
        .filter(
            or_(
                and_(Message.sender_id == current_user.user_id, Message.receiver_id == partner_uuid),
                and_(Message.sender_id == partner_uuid, Message.receiver_id == current_user.user_id),
            )
        )
        .order_by(Message.timestamp.asc())
        .all()
    )

    (
        db.query(Message)
        .filter(Message.sender_id == partner_uuid, Message.receiver_id == current_user.user_id, Message.read_status.is_(False))
        .update({Message.read_status: True}, synchronize_session=False)
    )
    db.commit()

    return [serialize_message(msg) for msg in thread]


@router.post("/send")
def send_message(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    receiver_id = data.get("receiver_id")
    content = (data.get("content") or "").strip()

    if not receiver_id or not content:
        raise HTTPException(status_code=400, detail="receiver_id and content are required")

    try:
        receiver_uuid = UUID(receiver_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid receiver ID")

    msg = Message(sender_id=current_user.user_id, receiver_id=receiver_uuid, content=content)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return serialize_message(msg)


# Backward-compatible aliases
@router.get("/")
def get_messages(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_conversations(db, current_user)


@router.post("/")
def send_message_alias(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return send_message(data, db, current_user)
