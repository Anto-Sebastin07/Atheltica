from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.auth.dependencies import get_current_user, get_db
from app.models.group import Group, GroupMembership
from app.models.user import User

router = APIRouter(prefix="/groups", tags=["Groups"])


def serialize_group(group: Group) -> dict:
    return {
        "group_id": str(group.group_id),
        "group_name": group.group_name,
        "description": group.description,
        "sport": group.sport,
        "banner_image": group.banner_image,
        "members_count": group.members_count,
        "created_by": str(group.created_by),
        "created_at": group.created_at.isoformat() if group.created_at else None,
    }


@router.get("/")
def get_groups(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    groups = db.query(Group).order_by(Group.created_at.desc()).limit(100).all()
    return [serialize_group(group) for group in groups]


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_group(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    group_name = (data.get("group_name") or "").strip()
    if not group_name:
        raise HTTPException(status_code=400, detail="group_name is required")

    group = Group(
        group_name=group_name,
        description=data.get("description"),
        sport=data.get("sport"),
        banner_image=data.get("banner_image"),
        created_by=current_user.user_id,
        members_count=1,
    )
    db.add(group)
    db.commit()
    db.refresh(group)

    membership = GroupMembership(group_id=group.group_id, user_id=current_user.user_id)
    db.add(membership)
    db.commit()

    return serialize_group(group)


@router.get("/{group_id}")
def get_group(group_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        group_uuid = UUID(group_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid group ID")

    group = db.query(Group).filter(Group.group_id == group_uuid).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    return serialize_group(group)


@router.post("/{group_id}/join")
def join_group(group_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        group_uuid = UUID(group_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid group ID")

    group = db.query(Group).filter(Group.group_id == group_uuid).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    existing = db.query(GroupMembership).filter(GroupMembership.group_id == group_uuid, GroupMembership.user_id == current_user.user_id).first()
    if not existing:
        db.add(GroupMembership(group_id=group_uuid, user_id=current_user.user_id))
        group.members_count = (group.members_count or 0) + 1
        db.commit()
        db.refresh(group)

    return {"members_count": group.members_count, "is_member": True}


@router.delete("/{group_id}/leave")
def leave_group(group_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        group_uuid = UUID(group_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid group ID")

    group = db.query(Group).filter(Group.group_id == group_uuid).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    membership = db.query(GroupMembership).filter(GroupMembership.group_id == group_uuid, GroupMembership.user_id == current_user.user_id).first()
    if membership:
        db.delete(membership)
        group.members_count = max((group.members_count or 1) - 1, 0)
        db.commit()
        db.refresh(group)

    return {"members_count": group.members_count, "is_member": False}


@router.get("/{group_id}/membership")
def get_membership(group_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        group_uuid = UUID(group_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid group ID")

    group = db.query(Group).filter(Group.group_id == group_uuid).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    existing = db.query(GroupMembership).filter(GroupMembership.group_id == group_uuid, GroupMembership.user_id == current_user.user_id).first()
    return {"is_member": existing is not None, "members_count": group.members_count or 0}
