
from datetime import date
from typing import Optional
from pydantic import Field as PyField

from sqlmodel import Field, SQLModel

isbn_pattern = r"^(\d{10}|\d{13})$"

class LivroBase(SQLModel):
    titulo: str 
    autor: str
    isbn: str | None = PyField(default= None,  pattern=isbn_pattern)
    titulo: str = Field(index = True)
    ano_publicacao: int | None = None

class Livro(LivroBase, table = True):
    __tablename__ = "livros"
    livro_id: int | None = Field(default=None, primary_key = True)

class LivroPublic(LivroBase):
    livro_id: int

class LivroCreate(LivroBase):
    pass
    
class LivroUpdate(LivroBase):
    titulo : str | None = None
    autor : str | None = None
    isbn : str | None = PyField(default= None, pattern= isbn_pattern)
    titulo : str | None = None
    ano_publicacao : int | None = None
