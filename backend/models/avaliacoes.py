from datetime import date

from sqlmodel import Field, SQLModel

class ReviewBase(SQLModel):
    nota: int = Field(ge = 1, le = 5)
    comentario: str | None = Field(default= None, min_length = 2, max_length = 500)

class Review(ReviewBase, table = True):
    __tablename__ = "avaliacoes"
    review_id : int | None = Field(default= None, primary_key= True)
    data: date = Field(default_factory= date.today)
    livro_id: int = Field(foreign_key= "livros.livro_id")

class ReviewPublic(ReviewBase):
    review_id: int
    data: date
    livro_id: int

class ReviewCreate(ReviewBase):
    livro_id: int

class ReviewUpdate(ReviewBase):
    nota: int | None = Field(default= None, ge = 1, le = 5)
    comentario: str | None = Field(default= None, min_length= 2, max_length=500)
    
    
