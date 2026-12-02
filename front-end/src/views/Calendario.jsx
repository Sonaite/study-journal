import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { habitoService } from '../services/habitoService';
import { FiChevronLeft, FiChevronRight, FiCheck, FiBookOpen } from 'react-icons/fi';

export default function Calendario() {
  const { user } = useApp();
  const [dataAtual, setDataAtual] = useState(new Date());
  const [estudos, setEstudos] = useState([]);
  const [habitos, setHabitos] = useState([]);

  const carregarDados = () => {
    if (user?.id) {
      estudoService.listarPorUsuario(user.id).then(setEstudos).catch(() => setEstudos([]));
      habitoService.listarPorUsuario(user.id).then(setHabitos).catch(() => setHabitos([]));
    }
  };

  useEffect(() => {
    carregarDados();
    
    // 🌟 TRUQUE: Ouve se a tela de hábitos avisou que algo mudou e atualiza
    const atualizar = () => carregarDados();
    window.addEventListener('habitosAtualizados', atualizar);
    return () => window.removeEventListener('habitosAtualizados', atualizar);
  }, [user?.id]);

  const ano = dataAtual.getFullYear();
  const mes = dataAtual.getMonth();
  
  const primeiroDiaDoMes = new Date(ano, mes, 1).getDay();
  const ultimoDiaDoMes = new Date(ano, mes + 1, 0).getDate();

  const diasDoMes = [];
  for (let i = 0; i < primeiroDiaDoMes; i++) {
    diasDoMes.push(null);
  }
  for (let dia = 1; dia <= ultimoDiaDoMes; dia++) {
    const mesStr = String(mes + 1).padStart(2, '0');
    const diaStr = String(dia).padStart(2, '0');
    diasDoMes.push(`${ano}-${mesStr}-${diaStr}`);
  }

  const mudarMes = (direcao) => {
    const novaData = new Date(dataAtual);
    const diaOriginal = novaData.getDate();
    novaData.setDate(1);
    novaData.setMonth(novaData.getMonth() + direcao);
    const ultimoDiaDoMes = new Date(
      novaData.getFullYear(),
      novaData.getMonth() + 1,
      0
    ).getDate();
    novaData.setDate(Math.min(diaOriginal, ultimoDiaDoMes));
    setDataAtual(novaData);
  };

  const nomeMes = dataAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const formatarTempoCalendario = (tempoSegundos) => {
    const tempoNum = Number(tempoSegundos) || 0;
    const totalMinutos = Math.round(tempoNum / 60);
    
    if (totalMinutos < 60) return `${totalMinutos}m`;
    
    const h = Math.floor(totalMinutos / 60);
    const m = totalMinutos % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="p-6 space-y-6 fade-in max-w-6xl mx-auto">
      <div className="flex justify-between items-center bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold capitalize text-gray-800 dark:text-white">{nomeMes}</h1>
          <p className="text-gray-400 text-sm mt-1">Acompanhamento consolidado de rotina, estudos e hábitos.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => mudarMes(-1)} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            <FiChevronLeft size={18} />
          </button>
          <button onClick={() => mudarMes(1)} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
        <div className="grid grid-cols-7 gap-3 mb-4 text-center font-bold text-xs text-gray-400 uppercase tracking-wider">
          <span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {diasDoMes.map((isoData, idx) => {
            if (!isoData) {
              return <div key={`vazio-${idx}`} className="h-28 rounded-2xl bg-transparent"></div>;
            }

            const estudosDoDia = estudos.filter(e => String(e.data).startsWith(isoData));
            
            // 🌟 De volta a forma rápida! O Java apaga a linha, então só checar se existe já basta.
            const habitosDoDia = habitos.filter(h => 
              h.registros?.some(r => String(r.data).startsWith(isoData))
            );

            const diaNumero = isoData.split('-')[2];
            const temAtividade = estudosDoDia.length > 0 || habitosDoDia.length > 0;

            return (
              <div 
                key={isoData} 
                className={`h-28 p-2.5 rounded-2xl border flex flex-col justify-between transition-all overflow-hidden ${
                  temAtividade 
                    ? 'bg-blue-50/30 border-blue-100 dark:bg-blue-950/10 dark:border-blue-900/30' 
                    : 'bg-gray-50/50 border-gray-100 dark:bg-gray-800/20 dark:border-gray-800/60'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold ${temAtividade ? 'text-brand-blue dark:text-blue-400' : 'text-gray-400'}`}>
                    {diaNumero}
                  </span>
                  
                  {habitosDoDia.length > 0 && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 px-1.5 py-0.5 rounded-md font-bold flex items-center gap-0.5" title={`${habitosDoDia.length} hábito(s) cumprido(s)`}>
                      <FiCheck size={10} /> {habitosDoDia.length}
                    </span>
                  )}
                </div>

                <div className="space-y-1 overflow-y-auto pr-1 max-h-[60px] custom-scrollbar">
                  
                  {estudosDoDia.map((est, i) => (
                    <div key={`est-${i}`} className="text-[10px] bg-brand-blue/10 dark:bg-blue-900/40 text-brand-blue dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold truncate flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-blue shrink-0"></span>
                      <span className="truncate">
                        {est.disciplinaNome || 'Geral'} ({formatarTempoCalendario(est.tempoEstudado)})
                      </span>
                    </div>
                  ))}

                  {habitosDoDia.map((hab, i) => (
                    <div key={`hab-${i}`} className="text-[10px] bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded font-semibold truncate flex items-center gap-1">
                      <FiCheck size={10} className="shrink-0" />
                      <span className="truncate">{hab.nome}</span>
                    </div>
                  ))}

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}