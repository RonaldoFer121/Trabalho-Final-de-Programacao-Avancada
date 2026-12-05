
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import select

from database import SessionDep
from models.avaliacoes import Review, ReviewCreate, ReviewPublic, ReviewUpdate
from models.livro import Livro



router = APIRouter(prefix= "/review", tags=["Avaliação"])

@router.post("/", response_model= ReviewPublic)
async def criar_review(review: ReviewCreate, session: SessionDep):
    if not session.get(Livro, review.livro_id):
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    db_review = Review.model_validate(review)
    session.add(db_review)
    session.commit()
    session.refresh(db_review)
    return db_review

@router.get("/", response_model= list[ReviewPublic])
async def ler_reviews( session: SessionDep, livro_id: int | None = None, offset: int = 0, limit: Annotated[int, Query(le=100)] = 100):
    lista = select(Review)
    if not livro_id:
        raise HTTPException(status_code=404 , detail="Livro nao encontrado")
    lista = lista.where(Review.livro_id == livro_id)
    reviews = session.exec(lista)
    return reviews

@router.get("/{review_id}", response_model= ReviewPublic)
async def ler_review(review_id: int, session: SessionDep ):
    review = session.get(Review, review_id)
    if not review:
        raise HTTPException(status_code= 404, detail= "A avaliação nao foi encontrada")
    return review

@router.patch("/{review_id}", response_model= ReviewPublic)
async def atualizar_review(review_id: int, review: ReviewUpdate, session: SessionDep):
    review_db = session.get(Review, review_id)
    if not review_db:
        raise HTTPException(status_code= 404, detail="A avaliação não foi encontrada")
    review_data = review.model_dump(exclude_unset=True)
    review_db.sqlmodel_update(review_data)
    session.add(review_db)
    session.commit()
    session.refresh(review_db)
    return review_db

@router.delete("/{review_id}")
async def deletar_review(review_id: int, session: SessionDep):
    review = session.get(Review, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="A avaliação não foi encontrada")
    session.delete(review)
    session.commit()
    return {"ok": True}

