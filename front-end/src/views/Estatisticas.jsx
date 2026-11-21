import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService'; 

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Estatisticas() {
  const { user } = useApp();
  
  const [horasPorDisciplina, setHorasPorDisciplina] = useState({});
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarEstatisticas = async () => {
      if (!user?.id) return;

      try {
        setCarregando(true);
        const resposta = await estudoService.listarPorUsuario(user.id);
        const registros = Array.isArray(resposta) ? resposta : [];

        const agrupamento = registros.reduce((acumulador, registro) => {
          const nomeDisciplina = registro.disciplinaNome || 'Outros';
          const tempoHoras = (Number(registro.tempoEstudado) || 0) / 3600;

          if (!acumulador[nomeDisciplina]) {
            acumulador[nomeDisciplina] = 0;
          }
          
          acumulador[nomeDisciplina] += tempoHoras;
          return acumulador;
        }, {});

        setHorasPorDisciplina(agrupamento);
      } catch (error) {
        console.error("Erro ao buscar registros para os gráficos:", error);
      } finally {
        setCarregando(false);
      }
    };

    buscarEstatisticas();
  }, [user?.id]); 

  const labelsGráfico = Object.keys(horasPorDisciplina);
  const dadosGrafico = Object.values(horasPorDisciplina);

  const dadosDisciplinas = {
    labels: labelsGráfico,
    datasets: [{
      label: 'Tempo Dedicado',
      data: dadosGrafico,
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'],
      borderRadius: 8,
      borderWidth: 0
    }]
  };

  // 🌟 MÁGICA AQUI: Converte os decimais de volta para um texto bonito
  const formatarTooltip = (valorDecimal) => {
    const totalMinutos = Math.round(valorDecimal * 60);
    if (totalMinutos < 60) return `${totalMinutos} min`;
    
    const h = Math.floor(totalMinutos / 60);
    const m = totalMinutos % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  // 🌟 CONFIGURAÇÃO PARA FORÇAR O GRÁFICO A USAR A TRADUÇÃO
  const opcoesGrafico = {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: (context) => {
            const valorDecimal = context.raw || 0;
            return ` Tempo: ${formatarTooltip(valorDecimal)}`;
          }
        }
      }
    }
  };

  const temDados = labelsGráfico.length > 0;

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Painel Analítico de Aprendizagem</h1>
        <p className="text-gray-400">Indicadores de desempenho gerados automaticamente do seu histórico.</p>
      </div>

      {carregando ? (
        <p className="text-gray-400 text-center py-10 animate-pulse font-medium">Calculando suas estatísticas...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Gráfico de Barras */}
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold mb-4">Tempo Estudado por Disciplina</h3>
            {temDados ? (
              // 🌟 Inserindo as opções personalizadas
              <Bar data={dadosDisciplinas} options={opcoesGrafico} />
            ) : (
              <p className="text-gray-400 text-center py-10 font-medium">Lance estudos no histórico para gerar os gráficos.</p>
            )}
          </div>

          {/* Distribuição percentual (Pizza) */}
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex flex-col justify-between border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold mb-4">Distribuição de Foco</h3>
            {temDados ? (
              <div className="max-w-[300px] mx-auto pb-4">
                {/* 🌟 Inserindo as opções personalizadas */}
                <Pie data={dadosDisciplinas} options={opcoesGrafico} />
              </div>
            ) : (
              <p className="text-gray-400 text-center py-10 font-medium">Dados insuficientes.</p>
            )}
          </div>
          
        </div>
      )}
    </div>
  );
}