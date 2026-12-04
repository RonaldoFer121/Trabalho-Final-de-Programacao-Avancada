from datetime import date
from typing import Annotated, Optional
from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy import create_engine
from sqlmodel import SQLModel, Session, Field, select

from database import SessionDep, create_db_and_tables
from models.livro import Livro, LivroCreate, LivroPublic, LivroUpdate

from routers import livro, review

app = FastAPI()

app.include_router(livro.router)
app.include_router(review.router)


@app.on_event("startup")
def on_startup():
    create_db_and_tables()



    











