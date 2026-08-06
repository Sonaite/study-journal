import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService'; // 🌟 Conectado ao BD

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Estatisticas() {
  const { user } = useApp();
  
  // 🌟 Estados para guardar os dados reais do Java
  const [horasPorDisciplina, setHorasPorDisciplina] = useState({});
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarEstatisticas = async () => {
      if (!user?.id) return;

      try {
        setCarregando(true);
        // Busca todos os registros de estudo do usuário no BD
        const resposta = await estudoService.listarPorUsuario(user.id);
        const registros = Array.isArray(resposta) ? resposta : [];

        // 🌟 MATEMÁTICA: Agrupa e soma as horas de disciplinas iguais
        const agrupamento = registros.reduce((acumulador, registro) => {
          const nomeDisciplina = registro.disciplina || 'Outros';
          const tempo = Number(registro.tempoEstudado) || 0;

          if (!acumulador[nomeDisciplina]) {
            acumulador[nomeDisciplina] = 0;
          }
          
          acumulador[nomeDisciplina] += tempo;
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
  }, [user?.id]); // Recarrega sempre que entrar na tela

  // 🌟 Configuração dinâmica dos Gráficos com base no Banco de Dados
  const labelsGráfico = Object.keys(horasPorDisciplina);
  const dadosGrafico = Object.values(horasPorDisciplina);

  const dadosDisciplinas = {
    labels: labelsGráfico,
    datasets: [{
      label: 'Horas Dedicadas',
      data: dadosGrafico,
      // Paleta com mais cores caso ele cadastre muitos assuntos
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'],
      borderRadius: 8,
      borderWidth: 0
    }]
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
            <h3 className="text-lg font-bold mb-4">Tempo Estudado por Disciplina (Horas)</h3>
            {temDados ? (
              <Bar data={dadosDisciplinas} />
            ) : (
              <p className="text-gray-400 text-center py-10 font-medium">Lance estudos no histórico para gerar os gráficos.</p>
            )}
          </div>

          {/* Distribuição percentual (Pizza) */}
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex flex-col justify-between border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold mb-4">Distribuição de Foco</h3>
            {temDados ? (
              <div className="max-w-[300px] mx-auto pb-4">
                <Pie data={dadosDisciplinas} />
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