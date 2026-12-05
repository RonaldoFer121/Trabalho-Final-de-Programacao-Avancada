from typing import Annotated

from fastapi import APIRouter, HTTPException, Path
import httpx

from models.livro import isbn_pattern

router = APIRouter(prefix= "/livro", tags=["ISBN"])

@router.get("/buscar_isbn/{isbn}")
async def buscar_isbn(isbn: Annotated[str, Path(pattern=isbn_pattern)] ):
    url = "https://openlibrary.org/search.json"
    parametros = {"isbn": isbn, "fields": "title,author_name,first_publish_year,number_of_pages_median,cover_i"}
    try:
        async with httpx.AsyncClient(timeout= 15) as client:
            resposta = await client.get(url, params= parametros)
    except httpx.TimeoutException:
        raise HTTPException(status_code= 504, detail= "A API demorou demais pra responder")
    except httpx.RequestError:
        raise HTTPException(status_code= 502, detail= "Não foi possivel acessar a Open Library")
    if resposta.status_code != 200:
        raise HTTPException(status_code= 502, detail= "A Open Library respondeu com erro")

    dados = resposta.json()
    if dados["numFound"] == 0:
        raise HTTPException(status_code=404, detail="ISBN não encontrado")

    doc = dados["docs"][0]
    autores = doc.get("author_name")
    cover_i = doc.get("cover_i")    
    return {
        "titulo": doc.get("title"),
        "autor": ", ".join(autores) if autores else None,
        "ano_publicacao": doc.get("first_publish_year"),
        "capa_url": f"https://covers.openlibrary.org/b/id/{cover_i}-M.jpg" if cover_i else None
    }