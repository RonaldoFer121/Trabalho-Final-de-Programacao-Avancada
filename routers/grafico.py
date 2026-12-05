
from fastapi import APIRouter
from sqlmodel import func, select

from database import SessionDep
from models import avaliacoes
from models.avaliacoes import Review


router = APIRouter(prefix="/grafico", tags= ["Grafico"])

@router.get("/estatistica")
async def gerar_grafico(session: SessionDep):
    consulta = select(Review.nota, func.count()).group_by(Review.nota)
    resultado = session.exec(consulta).all()
    contagem = dict(resultado)
    resposta =[]
    for nota in range(1, 6):
        resposta.append({"nota": nota, "contagem": contagem.get(nota, 0)})
    return resposta
        
   
