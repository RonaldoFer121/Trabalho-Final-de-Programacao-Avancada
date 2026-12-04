
from typing import Annotated

from fastapi import APIRouter, Query
from sqlmodel import select

from database import SessionDep
from models.avaliacoes import Review, ReviewCreate, ReviewPublic


router = APIRouter(prefix = "/review", tags= ["Avaliação"])

@router.post("/", response_model = ReviewPublic)
async def criar_review(review: ReviewCreate, session: SessionDep):
    db_review = Review.model_validate(review)
    session.add(db_review)
    session.commit()
    session.refresh(db_review)
    return db_review

@router.get("/", response_model= list[ReviewPublic])
async def ler_reviews(session: SessionDep, offset: int = 1, limit: Annotated[int, Query(le=100)] = 100):
    reviews = session.exec(select(Review).offset(offset).limit(limit))
    return reviews