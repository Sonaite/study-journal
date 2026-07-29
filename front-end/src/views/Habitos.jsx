import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';

export default function Habitos() {
  const { habitos, addHabito, toggleHabito, deleteHabito } = useApp();
  const [novoHabito, setNovoHabito] = useState('');
  const [categoria, setCategoria] = useState('Estudos');

  const handleCriar = (e) => {
    e.preventDefault();
    if (!novoHabito.trim()) return;
    addHabito({ nome: novoHabito, categoria });
    setNovoHabito('');
  };

  // Gera um array com os últimos 7 dias dinamicamente
  const getUltimos7Dias = () => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const iso = d.toISOString().split('T')[0];
      const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      return { iso, diaNome: diasSemana[d.getDay()] };
    });
  };

  const ultimosDias = getUltimos7Dias();

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Rastreador de Hábitos</h1>
        <p className="text-gray-400">Mantenha a consistência preenchendo os círculos diariamente.</p>
      </div>

      <form onSubmit={handleCriar} className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft flex gap-3 max-w-2xl">
        <input type="text" placeholder="Criar novo hábito..." value={novoHabito} onChange={e => setNovoHabito(e.target.value)} className="flex-1 p-2.5 rounded-xl border dark:border-gray-700 bg-transparent text-sm" />
        <button type="submit" className="bg-brand-blue text-white px-5 rounded-xl font-semibold"><FiPlus /></button>
      </form>

      <div className="bg-white dark:bg-brand-cardDark rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                <th className="p-4 font-bold text-gray-500 w-1/3">Meus Hábitos</th>
                {ultimosDias.map(dia => (
                  <th key={dia.iso} className="p-4 text-center text-xs font-bold text-gray-400">
                    {dia.diaNome}<br/><span className="font-normal">{dia.iso.split('-')[2]}</span>
                  </th>
                ))}
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {habitos.map(hab => (
                <tr key={hab.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="p-4">
                    <p className="font-bold text-sm text-gray-800 dark:text-gray-100">{hab.nome}</p>
                    <span className="text-xs text-brand-lightBlue">{hab.categoria}</span>
                  </td>
                  
                  {/* Bolinhas clicáveis de cada dia */}
                  {ultimosDias.map(dia => {
                    const concluido = hab.diasConcluidos?.includes(dia.iso);
                    return (
                      <td key={dia.iso} className="p-4 text-center">
                        <button 
                          onClick={() => toggleHabito(hab.id, dia.iso)}
                          className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center transition-all ${
                            concluido 
                              ? 'bg-feedback-success text-white shadow-sm' 
                              : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-transparent'
                          }`}
                        >
                          <FiCheck size={16} className={concluido ? "opacity-100" : "opacity-0"} />
                        </button>
                      </td>
                    );
                  })}

                  <td className="p-4 text-right">
                    <button onClick={() => { if(confirm("Excluir?")) deleteHabito(hab.id) }} className="text-gray-400 hover:text-feedback-danger p-2"><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
              {habitos.length === 0 && <tr><td colSpan="9" className="p-8 text-center text-gray-400 text-sm">Nenhum hábito cadastrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}