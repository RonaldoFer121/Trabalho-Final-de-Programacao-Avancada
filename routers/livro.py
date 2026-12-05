from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Query
import httpx
from sqlmodel import select
from pydantic import Field as PyField


from database import SessionDep
from models.avaliacoes import Review
from models.livro import Livro, LivroCreate, LivroPublic, LivroUpdate


router = APIRouter(prefix="/livro", tags=["Livros"])

@router.post("/")
async def criar_livro(livro : LivroCreate, session : SessionDep):
    if livro.isbn is not None:
        consulta = select(Livro).where(Livro.isbn == livro.isbn)
        isbn =  session.exec(consulta).first()
        if isbn is not None:
            raise HTTPException(status_code=409, detail="ISBN já cadastrado")
    db_livro = Livro.model_validate(livro)
    session.add(db_livro)
    session.commit()
    session.refresh(db_livro)
    return db_livro

@router.get("/", response_model=list[LivroPublic])
async def ler_livros(session : SessionDep, offset: int = 0, limit: Annotated[int, Query(le=100)] = 100):
    livros = session.exec(select(Livro)).all()
    return livros

@router.get("/{livro_id}", response_model=LivroPublic)
async def Ler_livro(livro_id: int, session: SessionDep):
    livro = session.get(Livro, livro_id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    return livro

@router.patch("/{livro_id}", response_model=LivroPublic)
async def atualizar_livro(livro_id: int, livro : LivroUpdate, session: SessionDep):
    db_livro = session.get(Livro, livro_id)
    if not db_livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    if livro.isbn is not None and livro.isbn != db_livro.isbn:
        consulta = select(Livro).where(Livro.isbn == livro.isbn)
        livro_existente = session.exec(consulta).first()
        if livro_existente is not None:
             raise HTTPException(status_code=409, detail="ISBN já cadastrado")
    livro_data = livro.model_dump(exclude_unset=True)
    db_livro.sqlmodel_update(livro_data)
    session.add(db_livro)
    session.commit()
    session.refresh(db_livro)
    return db_livro

@router.delete("/{livro_id}")
async def deletar_livro(livro_id : int, session: SessionDep):
    livro = session.get(Livro, livro_id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    lista = select(Review).where(Review.livro_id == livro_id)
    reviews = session.exec(lista).all()
    for review in reviews:
        session.delete(review)
    
    session.delete(livro)
    session.commit()
    return {"ok": True}
