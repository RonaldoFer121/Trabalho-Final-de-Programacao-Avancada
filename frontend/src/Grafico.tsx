import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Ponto = {
  nota: number;
  contagem: number;
};

type Props = {
  versao: number;
  livroId?: number;
  titulo?: string;
};

function Grafico({ versao, livroId, titulo }: Props) {
  const [dados, setDados] = useState<Ponto[]>([]);

  useEffect(() => {
    const url =
      livroId !== undefined
        ? `http://127.0.0.1:8000/grafico/estatistica?livro_id=${livroId}`
        : "http://127.0.0.1:8000/grafico/estatistica";

    fetch(url)
      .then((res) => (res.ok ? res.json() : []))
      .then((lista) => setDados(Array.isArray(lista) ? lista : []))
      .catch(() => setDados([]));
  }, [versao, livroId]);

  return (
    <div>
      <h2>{titulo ?? "Avaliações por nota (todos os livros)"}</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={dados}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="nota" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="contagem" fill="#4f46e5" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default Grafico;