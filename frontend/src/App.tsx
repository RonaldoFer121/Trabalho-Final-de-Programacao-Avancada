import { useEffect, useState, type FormEvent } from "react";
import Avaliacoes from "./avaliacoes";

type Livro = {
  livro_id: number;
  titulo: string;
  autor: string;
  isbn: string | null;
  ano_publicacao: number | null;
};

const URL_LIVROS = "http://127.0.0.1:8000/livro/";

function App() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [ano, setAno] = useState("");
  const [erro, setErro] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [capa, setCapa] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [livroSelecionado, setLivroSelecionado] = useState<Livro | null>(null);

  function carregarLivros() {
    fetch(URL_LIVROS)
      .then((res) => res.json())
      .then((dados) => setLivros(dados));
  }

  useEffect(() => {
    carregarLivros();
  }, []);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
  
    const corpo = {
      titulo,
      autor,
      isbn: isbn || null,
      ano_publicacao: ano ? Number(ano) : null,
    };

    const url = editandoId !== null ? `${URL_LIVROS}${editandoId}` : URL_LIVROS;
    const metodo = editandoId !== null ? "PATCH" : "POST";

    const res = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });

    if (!res.ok) {
      setErro(res.status === 409 ? "ISBN já cadastrado" : "Dados inválidos");
      return;
    }

    limparFormulario();
    carregarLivros();
  }
  
  async function excluir(id: number) {
    if (!confirm("Excluir este livro e as avaliações dele?")) return;

    await fetch(`${URL_LIVROS}${id}`, { method: "DELETE" });
    if (livroSelecionado?.livro_id === id) setLivroSelecionado(null);
    carregarLivros();
  }
  
  function limparFormulario() {
    setEditandoId(null);
    setTitulo("");
    setAutor("");
    setIsbn("");
    setAno("");
    setErro("");
    setCapa(null)
  }

  function editar(livro: Livro) {
    setEditandoId(livro.livro_id);
    setTitulo(livro.titulo);
    setAutor(livro.autor);
    setIsbn(livro.isbn ?? "");
    setAno(livro.ano_publicacao != null ? String(livro.ano_publicacao) : "");
  }
  async function buscarIsbn() {
    if (!isbn) return;
    setErro("");
    setBuscando(true);

    let res: Response;
    try {
      res = await fetch(`${URL_LIVROS}buscar_isbn/${isbn}`);
    } catch {
      setBuscando(false);
      setErro("Servidor indisponível");
      return;
    }
    setBuscando(false);

    if (!res.ok) {
      setErro(
      res.status === 404 ? "ISBN não encontrado"
      : res.status === 422 ? "ISBN inválido: use 10 ou 13 dígitos"
      : "Não foi possível buscar"
    );
    return;
    }

    const dados = await res.json();
    setTitulo(dados.titulo ?? "");
    setAutor(dados.autor ?? "");
    setAno(dados.ano_publicacao != null ? String(dados.ano_publicacao) : "");
    setCapa(dados.capa_url ?? null);
  }

  return (
    <div>
      <h1>Biblioteca Pessoal</h1>

      <form onSubmit={salvar}>
        <input placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
        <input placeholder="Autor" value={autor} onChange={(e) => setAutor(e.target.value)} required />
        <input placeholder="ISBN (10 ou 13 dígitos)" value={isbn} onChange={(e) => setIsbn(e.target.value)} />

        <button type="button" onClick={buscarIsbn} disabled={buscando}>
          {buscando ? "Buscando..." : "Buscar por ISBN"}
        </button>

        <input placeholder="Ano" type="number" value={ano} onChange={(e) => setAno(e.target.value)} />

        {capa && <img src={capa} alt="Capa do livro" width={100} />}
        
        <button type="submit">
          {editandoId !== null ? "Salvar alterações" : "Cadastrar"}
        </button>
        {editandoId !== null && (
          <button type="button" onClick={limparFormulario}>Cancelar</button>
        )}
        {erro && <p>{erro}</p>}
      </form>

      <ul>
        {livros.map((livro) => (
          <li key={livro.livro_id}>
            <strong>{livro.titulo}</strong> - {livro.autor}
            {livro.ano_publicacao != null && ` (${livro.ano_publicacao})`}
            <button onClick={() => excluir(livro.livro_id)}>Excluir</button>
            <button onClick={() => editar(livro)}>Editar</button>
            <button onClick={() => setLivroSelecionado(livro)}>Avaliações</button>
          </li>
        ))}
      </ul>
      {livroSelecionado && (
        <Avaliacoes
          key={livroSelecionado.livro_id}
          livroId={livroSelecionado.livro_id}
          titulo={livroSelecionado.titulo}
        />
      )}
    </div>
  );
}

export default App;