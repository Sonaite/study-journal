import React from 'react';
import { useApp } from '../context/AppContext';

export default function Calendario() {
  const { historico } = useApp();

  // Mapeia os dias com registros de estudos
  const diasEstudados = historico.map(h => h.data);

  // Gera dados simulados para o Heatmap (Últimos 30 dias)
  const hoje = new Date();
  const ultimosDias = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(hoje.getDate() - i);
    const dataFormatada = d.toISOString().split('T')[0];
    const encontrouEstudo = historico.filter(h => h.data === dataFormatada);
    const totalHoras = encontrouEstudo.reduce((sum, curr) => sum + Number(curr.tempoEstudado), 0);
    return { data: dataFormatada, horas: totalHoras };
  }).reverse();

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Calendário e Consistência</h1>
        <p className="text-gray-400">Visualize sua regularidade de estudos ao longo do tempo.</p>
      </div>

      {/* Mapa de Calor estilo GitHub */}
      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft">
        <h3 className="text-lg font-bold mb-4">Mapa de Evolução Diária (Heatmap)</h3>
        <div className="flex flex-wrap gap-2 justify-start items-center">
          {ultimosDias.map((dia, idx) => {
            let corEscala = "bg-gray-100 dark:bg-gray-800";
            if (dia.horas > 0 && dia.horas <= 2) corEscala = "bg-blue-200 dark:bg-blue-900";
            if (dia.horas > 2 && dia.horas <= 4) corEscala = "bg-blue-400 dark:bg-blue-700";
            if (dia.horas > 4) corEscala = "bg-brand-blue text-white";

            return (
              <div key={idx} title={`${dia.data}: ${dia.horas}h de estudo`} className={`w-10 h-10 rounded-lg flex items-center justify-center text-[10px] font-bold ${corEscala} transition-transform hover:scale-110 cursor-pointer`}>
                {dia.data.split('-')[2]}
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 mt-4 text-xs text-gray-400">
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-gray-200 dark:bg-gray-800 rounded"></span> Sem estudos</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-200 rounded"></span> 1h - 2h</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-400 rounded"></span> 2h - 4h</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-brand-blue rounded"></span> +4h</div>
        </div>
      </div>
    </div>
  );
}