from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.connection import Connection, ConnectionStatus
from app.models.user import User

router = APIRouter(prefix="/connections", tags=["Connections"])


def _serialize_user(user: User | None) -> dict | None:
    if not user:
        return None
    return {
        "user_id": str(user.user_id),
        "name": user.name,
        "role": user.role.value if hasattr(user.role, "value") else str(user.role),
        "location": user.location,
        "profile_photo": user.profile_photo,
    }


def _serialize_connection(conn: Connection, current_user_id: UUID, db: Session) -> dict:
    partner_id = conn.connected_user_id if conn.user_id == current_user_id else conn.user_id
    partner = db.query(User).filter(User.user_id == partner_id).first()
    return {
        "connection_id": str(conn.connection_id),
        "user_id": str(conn.user_id),
        "connected_user_id": str(conn.connected_user_id),
        "status": conn.status.value if hasattr(conn.status, "value") else str(conn.status),
        "created_at": conn.created_at.isoformat() if conn.created_at else None,
        "user": _serialize_user(partner),
    }


@router.get("/")
def get_connections(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conns = (
        db.query(Connection)
        .filter(or_(Connection.user_id == current_user.user_id, Connection.connected_user_id == current_user.user_id))
        .all()
    )
    return [_serialize_connection(conn, current_user.user_id, db) for conn in conns]


@router.get("/my")
def get_my_connections(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conns = (
        db.query(Connection)
        .filter(
            or_(Connection.user_id == current_user.user_id, Connection.connected_user_id == current_user.user_id),
            Connection.status == ConnectionStatus.accepted,
        )
        .all()
    )
    return [_serialize_connection(conn, current_user.user_id, db) for conn in conns]


@router.get("/pending")
def get_pending(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pending = (
        db.query(Connection)
        .filter(Connection.connected_user_id == current_user.user_id, Connection.status == ConnectionStatus.pending)
        .all()
    )
    return [_serialize_connection(conn, current_user.user_id, db) for conn in pending]


@router.post("/")
def send_request(payload: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    target_id = payload.get("connected_user_id")
    if not target_id:
        raise HTTPException(status_code=400, detail="connected_user_id is required")
    return _create_request(target_id, db, current_user)


@router.post("/request/{target_user_id}")
def request_by_id(target_user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return _create_request(target_user_id, db, current_user)


def _create_request(target_user_id: str, db: Session, current_user: User):
    try:
        target_uuid = UUID(target_user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid target user ID")

    if target_uuid == current_user.user_id:
        raise HTTPException(status_code=400, detail="Cannot connect to yourself")

    existing = (
        db.query(Connection)
        .filter(
            or_(
                (Connection.user_id == current_user.user_id) & (Connection.connected_user_id == target_uuid),
                (Connection.user_id == target_uuid) & (Connection.connected_user_id == current_user.user_id),
            )
        )
        .first()
    )
    if existing:
        return _serialize_connection(existing, current_user.user_id, db)

    conn = Connection(user_id=current_user.user_id, connected_user_id=target_uuid, status=ConnectionStatus.pending)
    db.add(conn)
    db.commit()
    db.refresh(conn)
    return _serialize_connection(conn, current_user.user_id, db)


@router.post("/accept/{connection_id}")
def accept_request(connection_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conn = _get_owned_pending(connection_id, db, current_user)
    conn.status = ConnectionStatus.accepted
    db.commit()
    db.refresh(conn)
    return _serialize_connection(conn, current_user.user_id, db)


@router.post("/reject/{connection_id}")
def reject_request(connection_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conn = _get_owned_pending(connection_id, db, current_user)
    conn.status = ConnectionStatus.rejected
    db.commit()
    db.refresh(conn)
    return _serialize_connection(conn, current_user.user_id, db)


def _get_owned_pending(connection_id: str, db: Session, current_user: User) -> Connection:
    try:
        conn_uuid = UUID(connection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid connection ID")

    conn = db.query(Connection).filter(Connection.connection_id == conn_uuid).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    if conn.connected_user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    status_value = conn.status.value if hasattr(conn.status, "value") else str(conn.status)
    if status_value != "pending":
        raise HTTPException(status_code=400, detail="Connection is not pending")
    return conn


@router.delete("/{connection_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_connection(connection_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        conn_uuid = UUID(connection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid connection ID")

    conn = (
        db.query(Connection)
        .filter(
            Connection.connection_id == conn_uuid,
            or_(Connection.user_id == current_user.user_id, Connection.connected_user_id == current_user.user_id),
        )
        .first()
    )
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")

    db.delete(conn)
    db.commit()
    return None
