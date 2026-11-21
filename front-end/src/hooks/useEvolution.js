import { useApp } from '../context/AppContext';

export function useEvolution() {
  const { historico, metas, habitos } = useApp();

  // 1. Percentual de cumprimento de metas
  const totalMetas = metas.length;
  const metasConcluidas = metas.filter(m => m.status === 'Concluída').length;
  const pctMetasConcluidas = totalMetas > 0 ? Math.round((metasConcluidas / totalMetas) * 100) : 0;

  // 2. Média diária de horas de estudo e total estudado hoje
  const totalHoras = historico.reduce((acc, curr) => acc + Number(curr.tempoEstudado) / 3600, 0);
  const mediaHorasDiarias = historico.length > 0 ? (totalHoras / new Set(historico.map(h => h.data)).size).toFixed(1) : 0;

  // 3. Disciplina mais estudada e menos estudada
  const horasPorDisciplina = historico.reduce((acc, curr) => {
    acc[curr.disciplina] = (acc[curr.disciplina] || 0) + Number(curr.tempoEstudado) / 3600;
    return acc;
  }, {});

  const ordenadoPorEstudo = Object.entries(horasPorDisciplina).sort((a, b) => b[1] - a[1]);
  const disciplinaMaisEstudada = ordenadoPorEstudo[0] ? ordenadoPorEstudo[0][0] : "Nenhum registro";
  const disciplinaMenosEstudada = ordenadoPorEstudo[ordenadoPorEstudo.length - 1] ? ordenadoPorEstudo[ordenadoPorEstudo.length - 1][0] : "Nenhum registro";

  // 4. Maior sequência (Streak) de Hábitos ativos
  const maiorStreakHabito = habitos.length > 0 ? Math.max(...habitos.map(h => h.streak)) : 0;

  return {
    pctMetasConcluidas,
    mediaHorasDiarias,
    disciplinaMaisEstudada,
    disciplinaMenosEstudada,
    maiorStreakHabito,
    horasPorDisciplina, // Usado diretamente no Chart.js
    totalMetas,
    metasConcluidas
  };
}