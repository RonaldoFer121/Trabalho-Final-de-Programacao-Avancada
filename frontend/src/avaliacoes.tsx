import { useEffect, useState, type FormEvent } from "react";
import Grafico from "./Grafico";


type Avaliacao = {
  review_id: number;
  nota: number;
  comentario: string | null;
  data: string;
  livro_id: number;
};

type Props = {
  livroId: number;
  titulo: string;
};

const URL_REVIEW = "http://127.0.0.1:8000/review/";

function Avaliacoes({livroId, titulo}: Props) {
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [nota, setNota] = useState("5");
  const [comentario, setComentario] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);

  function carregar() {
    fetch(`${URL_REVIEW}?livro_id=${livroId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((dados) => setAvaliacoes(Array.isArray(dados) ? dados : []))
      .catch(() => setAvaliacoes([]));
  }

  useEffect(() => {
    carregar();
  }, [livroId]);

  function limpar() {
    setEditandoId(null);
    setNota("5");
    setComentario("");
    setErro("");
  }

  function editar(a: Avaliacao) {
    setEditandoId(a.review_id);
    setNota(String(a.nota));
    setComentario(a.comentario ?? "");
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");

    const corpo =
      editandoId !== null
        ? { nota: Number(nota), comentario: comentario || null }
        : { nota: Number(nota), comentario: comentario || null, livro_id: livroId };

    const url = editandoId !== null ? `${URL_REVIEW}${editandoId}` : URL_REVIEW;
    const metodo = editandoId !== null ? "PATCH" : "POST";

    const res = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });

    if (!res.ok) {
      setErro("Dados inválidos: o comentário precisa ter ao menos 2 caracteres");
      return;
    }

    limpar();
    carregar();
    setVersao((v) => v + 1);
  }

  async function excluir(id: number) {
    if (!confirm("Excluir esta avaliação?")) return;
    await fetch(`${URL_REVIEW}${id}`, { method: "DELETE" });
    carregar();
    setVersao((v) => v + 1);
  }

  return (
    <div>
      <h2>Avaliações de {titulo}</h2>

      <form onSubmit={salvar}>
        <select value={nota} onChange={(e) => setNota(e.target.value)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <input
          placeholder="Comentário (opcional)"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
        <button type="submit">
          {editandoId !== null ? "Salvar alterações" : "Avaliar"}
        </button>
        {editandoId !== null && (
          <button type="button" onClick={limpar}>Cancelar</button>
        )}
        {erro && <p>{erro}</p>}
      </form>

      <ul>
        {avaliacoes.map((a) => (
          <li key={a.review_id}>
            Nota {a.nota}/5 - {a.comentario} ({a.data})
            <button onClick={() => editar(a)}>Editar</button>
            <button onClick={() => excluir(a.review_id)}>Excluir</button>
          </li>
        ))}
      </ul>
      <Grafico versao={versao} livroId={livroId} titulo={`Notas de ${titulo}`} />
    </div>
  );
}

export default Avaliacoes;