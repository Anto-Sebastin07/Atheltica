from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.post import Comment, Post
from app.models.user import User

router = APIRouter(prefix="/posts", tags=["Posts"])


def serialize_post(post: Post, db: Session) -> dict:
    author = db.query(User).filter(User.user_id == post.user_id).first()
    return {
        "post_id": str(post.post_id),
        "user_id": str(post.user_id),
        "content": post.content,
        "media_link": post.media_link,
        "media_type": post.media_type,
        "likes_count": post.likes_count,
        "timestamp": post.timestamp.isoformat() if post.timestamp else None,
        "author_name": author.name if author else "Athlete",
        "author_photo": author.profile_photo if author else None,
    }


def serialize_comment(comment: Comment, db: Session) -> dict:
    author = db.query(User).filter(User.user_id == comment.user_id).first()
    return {
        "comment_id": str(comment.comment_id),
        "post_id": str(comment.post_id),
        "user_id": str(comment.user_id),
        "content": comment.content,
        "timestamp": comment.timestamp.isoformat() if comment.timestamp else None,
        "author_name": author.name if author else "Unknown",
        "author_photo": author.profile_photo if author else None,
    }


@router.get("/")
def get_feed(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    posts = db.query(Post).order_by(Post.timestamp.desc()).offset(skip).limit(limit).all()
    return [serialize_post(post, db) for post in posts]


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_post(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    post = Post(
        user_id=current_user.user_id,
        content=(data.get("content") or "").strip(),
        media_link=data.get("media_link"),
        media_type=data.get("media_type"),
        timestamp=datetime.utcnow(),
        likes_count=0,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return serialize_post(post, db)


@router.get("/user/{user_id}")
def get_user_posts(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    posts = db.query(Post).filter(Post.user_id == user_uuid).order_by(Post.timestamp.desc()).all()
    return [serialize_post(post, db) for post in posts]


@router.get("/{post_id}")
def get_post(post_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        post_uuid = UUID(post_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid post ID")

    post = db.query(Post).filter(Post.post_id == post_uuid).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return serialize_post(post, db)


@router.post("/{post_id}/like")
def like_post(post_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        post_uuid = UUID(post_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid post ID")

    post = db.query(Post).filter(Post.post_id == post_uuid).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    post.likes_count = (post.likes_count or 0) + 1
    db.commit()
    db.refresh(post)
    return serialize_post(post, db)


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(post_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        post_uuid = UUID(post_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid post ID")

    post = db.query(Post).filter(Post.post_id == post_uuid, Post.user_id == current_user.user_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found or not authorized")

    db.delete(post)
    db.commit()
    return None


@router.get("/{post_id}/comments")
def get_comments(post_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        post_uuid = UUID(post_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid post ID")

    comments = db.query(Comment).filter(Comment.post_id == post_uuid).order_by(Comment.timestamp.asc()).all()
    return [serialize_comment(comment, db) for comment in comments]


@router.post("/{post_id}/comments", status_code=status.HTTP_201_CREATED)
def add_comment(
    post_id: str,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    content = (data.get("content") or "").strip()
    if not content:
        raise HTTPException(status_code=400, detail="content is required")

    try:
        post_uuid = UUID(post_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid post ID")

    post = db.query(Post).filter(Post.post_id == post_uuid).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    comment = Comment(post_id=post_uuid, user_id=current_user.user_id, content=content)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return serialize_comment(comment, db)
