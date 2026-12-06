# Biblioteca Pessoal

Aplicação web para cadastrar livros e avaliações.
Backend: FastAPI + SQLModel + SQLite. Frontend: React + Vite (TypeScript).

## Funcionalidades
- CRUD de livros e de avaliações (relação 1:N)
- Busca de dados do livro por ISBN na Open Library (título, autor, ano e capa)
- Gráfico de barras com a quantidade de avaliações por nota, para cada livro

## Como executar

### Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload

API em http://127.0.0.1:8000 (documentação em /docs).

### Frontend
cd frontend
npm install
npm run dev

Aplicação em http://localhost:5173.

## Observações
- É preciso ter Python 3 e Node.js instalados.
- A busca por ISBN usa a API da Open Library e precisa de internet.
- O banco SQLite (database.db) é criado automaticamente na primeira execução.