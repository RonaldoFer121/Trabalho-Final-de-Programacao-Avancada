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

type LivroResumo = {
  livro_id: number;
  titulo: string;
};

type Review = {
  livro_id: number;
  nota: number;
};

type Props = {
  livros: LivroResumo[];
  versao: number;
};

function TituloTick({
  x = 0,
  y = 0,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value: string };
}) {
  const texto = payload?.value ?? "";
  const linha1 = texto.slice(0, 18);
  const resto = texto.slice(18);
  const linha2 = resto.length > 18 ? resto.slice(0, 17) + "…" : resto;

  return (
    <text x={x} y={y} textAnchor="end" fontSize={12} fill="#374151">
      <tspan x={x} dy={linha2 ? "-0.1em" : "0.35em"}>{linha1}</tspan>
      {linha2 && <tspan x={x} dy="1.2em">{linha2}</tspan>}
    </text>
  );
}

function Grafico({ livros, versao }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/review/")
      .then((res) => (res.ok ? res.json() : []))
      .then((lista) => setReviews(Array.isArray(lista) ? lista : []))
      .catch(() => setReviews([]));
  }, [versao]);

  const dados = livros.flatMap((livro) => {
    const notas = reviews
      .filter((r) => r.livro_id === livro.livro_id)
      .map((r) => r.nota);
    if (notas.length === 0) return [];
    const media = notas.reduce((soma, n) => soma + n, 0) / notas.length;
    return [{ titulo: livro.titulo, media: Number(media.toFixed(2)) }];
  });

  return (
    <div className="painel">
      <h2>Nota média por livro</h2>
      {dados.length === 0 ? (
        <p>Nenhum livro avaliado ainda.</p>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(300, dados.length * 40)}>
          <BarChart layout="vertical" data={dados} margin={{ left: 10, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[0, 5]} />
            <YAxis
              type="category"
              dataKey="titulo"
              width={140}
              interval={0}
              tick={<TituloTick />}
            />
            <Tooltip />
            <Bar dataKey="media" fill="#4f46e5" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default Grafico;