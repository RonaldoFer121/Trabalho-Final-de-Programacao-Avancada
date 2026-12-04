
from datetime import date
from typing import Optional

from sqlmodel import Field, SQLModel

class LivroBase(SQLModel):
    titulo: str 
    autor: str
    isbn: str | None = None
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
    isbn : str | None = None
    titulo : str | None = None
    ano_publicacao : int | None = None
