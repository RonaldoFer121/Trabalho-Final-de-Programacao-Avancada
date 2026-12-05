from datetime import date
from typing import Annotated, Optional
from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy import create_engine
from sqlmodel import SQLModel, Session, Field, select

from database import SessionDep, create_db_and_tables
from models.livro import Livro, LivroCreate, LivroPublic, LivroUpdate

from routers import grafico, livro, review, isbn

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins= ["http://localhost:5173","http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers= ["Content-Type"]
)

app.include_router(livro.router)
app.include_router(review.router)
app.include_router(isbn.router)
app.include_router(grafico.router)


@app.on_event("startup")
def on_startup():
    create_db_and_tables()



    











