import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ProgressBar from '../components/ProgressBar';
import { FiPlus, FiTrash2, FiEdit, FiCalendar } from 'react-icons/fi';

export default function Metas() {
  const { metas, addMeta, updateMeta, deleteMeta } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    titulo: '', valorAtual: 0, valorTotal: 100, unidade: 'Aulas', dataLimite: ''
  });

  const handleSalvar = (e) => {
    e.preventDefault();

    // TRAVA DE SEGURANÇA: Impede que o valor atual seja maior que o total
    if (formData.valorAtual > formData.valorTotal) {
      alert("O valor 'Já realizado' não pode ser maior que a 'Meta Total'!");
      return;
    }

    if (editId) updateMeta(editId, formData);
    else addMeta(formData);
    
    setFormData({ titulo: '', valorAtual: 0, valorTotal: 100, unidade: 'Aulas', dataLimite: '' });
    setShowModal(false);
  };

  const handleEditar = (meta) => {
    setEditId(meta.id);
    setFormData(meta);
    setShowModal(true);
  };

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Metas</h1>
          <p className="text-gray-400">Acompanhe seu progresso de forma quantitativa.</p>
        </div>
        <button onClick={() => { setEditId(null); setFormData({ titulo: '', valorAtual: 0, valorTotal: 100, unidade: 'Aulas', dataLimite: '' }); setShowModal(true); }} className="bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all active:scale-[0.98]">
          <FiPlus /> Nova Meta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metas.map(meta => {
          const progressoPct = meta.valorTotal > 0 ? Math.round((meta.valorAtual / meta.valorTotal) * 100) : 0;
          
          // LÓGICA DA TAG DINÂMICA
          const isConcluida = meta.valorAtual >= meta.valorTotal;
          const statusTexto = isConcluida ? 'Concluída' : 'Em Progresso';
          const corTag = isConcluida 
            ? 'bg-green-50 dark:bg-green-950/40 text-feedback-success' 
            : 'bg-blue-50 dark:bg-blue-950/40 text-brand-lightBlue';

          return (
            <div key={meta.id} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <h3 className="text-lg font-bold line-clamp-2">{meta.titulo}</h3>
                  {/* TAG DINÂMICA APLICADA AQUI */}
                  <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md font-bold whitespace-nowrap ${corTag}`}>
                    {statusTexto}
                  </span>
                </div>
                
                <div className="flex justify-between items-end mb-2">
                  <span className="text-2xl font-black text-gray-800 dark:text-gray-100">
                    {meta.valorAtual} <span className="text-sm font-medium text-gray-400">/ {meta.valorTotal} {meta.unidade}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
                    <FiCalendar /> {meta.dataLimite ? meta.dataLimite.split('-').reverse().join('/') : 'Sem prazo'}
                  </span>
                </div>
                
                <ProgressBar titulo="Progresso" progresso={progressoPct} />
              </div>

              <div className="flex justify-end gap-1 mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button onClick={() => handleEditar(meta)} className="p-2 text-brand-lightBlue hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl transition-colors"><FiEdit size={16} /></button>
                <button onClick={() => { if(confirm("Excluir meta permanentemente?")) deleteMeta(meta.id) }} className="p-2 text-feedback-danger hover:bg-red-50 dark:hover:bg-red-950 rounded-xl transition-colors"><FiTrash2 size={16} /></button>
              </div>
            </div>
          );
        })}

        {metas.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400 text-sm">
            Nenhuma meta cadastrada ainda. Crie sua primeira meta!
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form onSubmit={handleSalvar} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-md space-y-4 animate-in zoom-in-95">
            <h2 className="text-xl font-bold">{editId ? 'Atualizar Meta' : 'Nova Meta'}</h2>
            
            <input type="text" placeholder="Título da Meta (Ex: Curso de Java)" required value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all" />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Já realizado</label>
                {/* TRAVA ADICIONADA: O campo 'max' limita o input nas setinhas do teclado/mouse */}
                <input type="number" min="0" max={formData.valorTotal} required value={formData.valorAtual} onChange={e => setFormData({...formData, valorAtual: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all" />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Meta Total</label>
                <input type="number" min="1" required value={formData.valorTotal} onChange={e => setFormData({...formData, valorTotal: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Unidade (ex: Horas)</label>
                <input type="text" placeholder="Aulas, Páginas..." required value={formData.unidade} onChange={e => setFormData({...formData, unidade: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all" />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Prazo Final</label>
                <input type="date" required value={formData.dataLimite} onChange={e => setFormData({...formData, dataLimite: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all" />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-medium transition-all active:scale-[0.98]">Salvar Meta</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}