# Biblioteca Pessoal

Aplicação web para cadastrar livros e avaliá-los. O backend é uma API REST em **FastAPI** (SQLModel + SQLite) e o frontend é uma página em **React + Vite** (TypeScript) que consome essa API.

**Autor:** Ronaldo Fernandes Rocha Baeça

## Funcionalidades

- CRUD de **livros** (título, autor, ISBN, ano de publicação).
- CRUD de **avaliações** (nota de 1 a 5, comentário opcional, data automática), ligadas a um livro (relacionamento 1:N).
- **Busca por ISBN** na API externa Open Library: preenche título, autor e ano e mostra a capa.
- **Gráfico de barras** com a nota média de cada livro (Recharts).
- Validações e tratamento de erros (ISBN inválido ou repetido, livro inexistente, falha da API externa).

## Tecnologias

- Backend: Python, FastAPI, SQLModel, SQLite, httpx, Uvicorn
- Frontend: React, TypeScript, Vite, Recharts

## Como executar

Pré-requisitos: **Python 3.10 ou superior** e **Node.js** (versão LTS) instalados.

### 1. Backend

```
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

- API em http://127.0.0.1:8000
- Documentação interativa (Swagger) em http://127.0.0.1:8000/docs
- O banco `database.db` é criado automaticamente em `backend/` na primeira execução. **Rode o `uvicorn` de dentro de `backend/`**, senão os imports e o banco não são encontrados.

### 2. Frontend (em outro terminal)

```
cd frontend
npm install
npm run dev
```

- Aplicação em http://localhost:5173
- O backend precisa estar rodando. O frontend chama a API em `http://127.0.0.1:8000`.

## Estrutura de pastas

```
BibliotecaPessoal/
├── README.md
├── .gitignore
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   ├── models/
│   │   ├── livro.py
│   │   └── avaliacoes.py
│   └── routers/
│       ├── livro.py
│       ├── review.py
│       ├── isbn.py
│       └── grafico.py
└── frontend/
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── avaliacoes.tsx
        ├── Grafico.tsx
        └── index.css
```

### Backend (`backend/`)

| Arquivo | Função |
|---|---|
| `main.py` | Cria o app FastAPI, configura o CORS (libera `localhost:5173`), registra os routers e cria as tabelas ao iniciar. |
| `database.py` | Configura o engine do SQLite, cria as tabelas e fornece a sessão do banco (`SessionDep`) para as rotas. |
| `models/livro.py` | Modelos do livro: `Livro` (tabela `livros`) e os modelos de entrada e saída (`LivroCreate`, `LivroUpdate`, `LivroPublic`). Define o padrão do ISBN (10 ou 13 dígitos). |
| `models/avaliacoes.py` | Modelos da avaliação: `Review` (tabela `avaliacoes`, com chave estrangeira para `livros`) e `ReviewCreate`, `ReviewUpdate`, `ReviewPublic`. Valida a nota (1 a 5) e o comentário (2 a 500 caracteres). |
| `routers/livro.py` | Rotas do CRUD de livros. |
| `routers/review.py` | Rotas do CRUD de avaliações, com filtro por livro. |
| `routers/isbn.py` | Rota que consulta a Open Library e devolve só os campos de interesse. |
| `routers/grafico.py` | Rota de estatística: contagem de avaliações por nota (aceita filtro por livro). |
| `requirements.txt` | Dependências do backend. |

### Frontend (`frontend/src/`)

| Arquivo | Função |
|---|---|
| `main.tsx` | Ponto de entrada do React. |
| `App.tsx` | Tela principal: formulário de livro (com busca por ISBN e capa), lista de livros, painel de avaliações do livro selecionado e gráfico. |
| `avaliacoes.tsx` | Componente com o formulário e a lista de avaliações de um livro. |
| `Grafico.tsx` | Gráfico de barras da nota média por livro. |
| `index.css` | Estilos da página. |

## Como o código funciona

1. O usuário usa a interface React. Cada ação (cadastrar, editar, excluir, buscar) é uma requisição `fetch` para a API.
2. O **router** do FastAPI recebe a requisição e valida os dados com os modelos (por exemplo, nota fora de 1 a 5 ou ISBN inválido retornam erro **422**).
3. O router consulta ou altera o **SQLite** pelo SQLModel e devolve o resultado em JSON.
4. O React atualiza a tela com a resposta. Em caso de erro, mostra a mensagem e o código de status.

**Modelos separados:** cada entidade tem um modelo para a tabela, um para criar, um para atualizar (campos opcionais) e um para a resposta pública. Assim o cliente não escolhe o `id` e a API controla o que devolve.

**Busca por ISBN:** o frontend chama `GET /livro/buscar_isbn/{isbn}`. O backend consulta a Open Library com `httpx` (timeout de 15 s) e devolve apenas `titulo`, `autor`, `ano_publicacao` e `capa_url`. A capa não é gravada no banco, só é exibida na hora da busca.

**Regras de negócio:**
- O ISBN é opcional, mas, quando informado, precisa ter 10 ou 13 dígitos e não pode repetir (erro 409).
- Uma avaliação só pode ser criada para um livro que existe (erro 404 caso contrário).
- A data da avaliação é preenchida automaticamente na criação.
- Ao excluir um livro, as avaliações dele também são apagadas.

**Gráfico:** o `Grafico.tsx` busca livros e avaliações já carregados, calcula a média de cada livro no próprio frontend e desenha as barras. Livros sem avaliação não aparecem.

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/livro/` | Cria um livro |
| GET | `/livro/` | Lista os livros |
| GET | `/livro/{livro_id}` | Consulta um livro |
| PATCH | `/livro/{livro_id}` | Atualiza um livro |
| DELETE | `/livro/{livro_id}` | Exclui o livro e suas avaliações |
| GET | `/livro/buscar_isbn/{isbn}` | Busca dados do livro na Open Library |
| POST | `/review/` | Cria uma avaliação |
| GET | `/review/?livro_id=` | Lista avaliações (filtro opcional por livro) |
| GET | `/review/{review_id}` | Consulta uma avaliação |
| PATCH | `/review/{review_id}` | Atualiza nota e comentário |
| DELETE | `/review/{review_id}` | Exclui uma avaliação |
| GET | `/grafico/estatistica?livro_id=` | Contagem de avaliações por nota |

## Observações

- A busca por ISBN precisa de internet e depende da disponibilidade da Open Library. Para testar, use o ISBN `9780140328721`.
- Para recriar o banco do zero, pare o servidor e apague `backend/database.db`.

