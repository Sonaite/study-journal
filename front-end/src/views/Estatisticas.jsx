import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { useEvolution } from '../hooks/useEvolution';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Estatisticas() {
  const stats = useEvolution();

  // Configuração do Gráfico de Horas por Disciplina
  const dadosDisciplinas = {
    labels: Object.keys(stats.horasPorDisciplina),
    datasets: [{
      label: 'Horas Dedicadas',
      data: Object.values(stats.horasPorDisciplina),
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
      borderRadius: 8
    }]
  };

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Painel Analítico de Aprendizagem</h1>
        <p className="text-gray-400">Indicadores de desempenho gerados automaticamente.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Barras */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft">
          <h3 className="text-lg font-bold mb-4">Tempo Estudado por Disciplina (Horas)</h3>
          {Object.keys(stats.horasPorDisciplina).length > 0 ? (
            <Bar data={dadosDisciplinas} />
          ) : (
            <p className="text-gray-400 text-center py-10">Lance estudos no histórico para gerar os gráficos.</p>
          )}
        </div>

        {/* Distribuição percentual */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex flex-col justify-between">
          <h3 className="text-lg font-bold mb-4">Distribuição de Foco</h3>
          {Object.keys(stats.horasPorDisciplina).length > 0 ? (
            <div className="max-w-[300px] mx-auto"><Pie data={dadosDisciplinas} /></div>
          ) : (
            <p className="text-gray-400 text-center py-10">Dados insuficientes.</p>
          )}
        </div>
      </div>
    </div>
  );
}