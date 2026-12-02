import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { metaService } from '../services/metaService';
import { FiPlus, FiTrash2, FiEdit, FiCalendar, FiCheckCircle, FiClock, FiInfo } from 'react-icons/fi';
import ProgressBar from '../components/ProgressBar'; 

export default function Metas() {
  const { user } = useApp();
  const [metas, setMetas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // 🌟 NOVO: Sistema de Toast Flutuante igual ao Diário de Aprendizagem
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'success' });
  
  const [formData, setFormData] = useState({
    nome: '',
    jaRealizado: 0,
    metaTotal: 100,
    unidade: 'Horas',
    prazoFinal: ''
  });

  useEffect(() => {
    if (user?.id) {
      carregarMetas();
    }
  }, [user]);

  const carregarMetas = async () => {
    try {
      setCarregando(true);
      const resposta = await metaService.listarPorUsuario(user.id);
      const dados = resposta?.data !== undefined ? resposta.data : resposta;

      if (Array.isArray(dados)) {
        setMetas(dados);
      } else {
        setMetas([]);
      }
    } catch (error) {
      console.error("Erro ao buscar metas:", error);
      setMetas([]);
    } finally {
      setCarregando(false);
    }
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    
    const jaRealizadoNum = Number(formData.jaRealizado);
    const metaTotalNum = Number(formData.metaTotal);

    if (!Number.isFinite(metaTotalNum) || metaTotalNum <= 0) {
      mostrarFeedback("O total da meta deve ser maior que zero.", "danger");
      return;
    }

    if (jaRealizadoNum > metaTotalNum) {
      mostrarFeedback("O valor realizado não pode ser maior que o total da meta!", "danger");
      return;
    }

    try {
      if (editId) {
        const metaParaAtualizar = metas.find(m => m.id === editId);
        const dadosAtualizados = {
          ...metaParaAtualizar,
          nome: formData.nome,
          jaRealizado: jaRealizadoNum,
          metaTotal: metaTotalNum,
          unidade: formData.unidade,
          prazoFinal: formData.prazoFinal || null
        };
        
        await metaService.editar(editId, dadosAtualizados);
        mostrarFeedback('Meta atualizada com sucesso! 🚀', 'success');
      } else {
        await metaService.criar({
          nome: formData.nome,
          jaRealizado: jaRealizadoNum,
          metaTotal: metaTotalNum,
          unidade: formData.unidade,
          prazoFinal: formData.prazoFinal || null,
          usuarioId: user.id
        });

        mostrarFeedback('Meta criada com sucesso! 🎉', 'success');
      }

      await carregarMetas();
      setShowModal(false);
      setFormData({
        nome: '',
        jaRealizado: 0,
        metaTotal: 100,
        unidade: 'Horas',
        prazoFinal: ''
      });
    } catch (error) {
      mostrarFeedback("Erro ao salvar meta: " + error.message, "danger");
    }
  };

  // 🌟 Função unificada para o feedback flutuante
  const mostrarFeedback = (texto, tipo = 'success') => {
    setToast({ show: true, texto, tipo });
    setTimeout(() => setToast({ show: false, texto: '', tipo: 'success' }), 3000);
  };

  const formatarDataSegura = (data) => {
    if (!data) return 'Sem data';
    
    if (Array.isArray(data)) {
      const [ano, mes, dia] = data;
      if (!ano) return 'Sem data';
      return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`;
    }
    
    if (typeof data === 'string') {
      const apenasData = data.split('T')[0];
      if (apenasData.includes('-')) {
        const partes = apenasData.split('-');
        if (partes.length === 3) {
          return `${partes[2].padStart(2, '0')}/${partes[1].padStart(2, '0')}/${partes[0]}`;
        }
      }
    }
    
    return 'Sem data';
  };

  const normalizarDataISO = (data) => {
    if (Array.isArray(data)) {
      const [ano, mes, dia] = data;
      return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    }
    if (typeof data === 'string') return data.split('T')[0];
    return null;
  };

  const handleIniciarEdicao = (meta) => {
    setEditId(meta.id);
    
    let prazoFormatado = '';
    if (Array.isArray(meta.prazoFinal)) {
      prazoFormatado = `${meta.prazoFinal[0]}-${String(meta.prazoFinal[1]).padStart(2, '0')}-${String(meta.prazoFinal[2]).padStart(2, '0')}`;
    } else if (typeof meta.prazoFinal === 'string') {
      prazoFormatado = meta.prazoFinal.split('T')[0];
    }

    setFormData({
      nome: meta.nome || '',
      jaRealizado: Number(meta.jaRealizado) || 0,
      metaTotal: Number(meta.metaTotal) || 100,
      unidade: meta.unidade || 'Horas',
      prazoFinal: prazoFormatado
    });
    setShowModal(true);
  };

  const handleExcluirMeta = async (metaId) => {
    if (!window.confirm("Excluir meta permanentemente?")) return;

    try {
      await metaService.excluir(metaId);
      setMetas(prevMetas => prevMetas.filter(m => m.id !== metaId));
      mostrarFeedback('Meta excluída! 🗑️', 'danger');
    } catch (error) {
      mostrarFeedback("Erro ao deletar meta.", "danger");
    }
  };

  if (carregando) {
    return <div className="p-6 text-gray-400">Carregando suas metas...</div>;
  }

  return (
    <div className="p-6 space-y-6 fade-in relative">
      
      {/* 🌟 TOAST NOTIFICATION (FLUTUANTE NO TOPO DIREITO - IDÊNTICO AO DIÁRIO) */}
      {toast.show && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-8 fade-in duration-300">
          <div className={`
            backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold tracking-wide border
            ${toast.tipo === 'success' 
              ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' 
              : 'bg-rose-500/15 border-rose-500/20 text-rose-700 dark:text-rose-400'}
          `}>
            {toast.tipo === 'success' ? <FiCheckCircle size={18} /> : <FiInfo size={18} />}
            {toast.texto}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Minhas Metas</h1>
          <p className="text-gray-400">Acompanhe seu progresso de forma quantitativa.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditId(null);
            setFormData({
              nome: '',
              jaRealizado: 0,
              metaTotal: 100,
              unidade: 'Horas',
              prazoFinal: ''
            });
            setShowModal(true);
          }}
          className="bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all active:scale-[0.98]"
        >
          <FiPlus /> Nova Meta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(metas) && metas.map((meta, index) => {
          if (!meta) return null;

          const metaTotalSeguro = Number(meta.metaTotal) || 1; 
          const jaRealizadoSeguro = Number(meta.jaRealizado) || 0;
          const progressoPct = Math.round((jaRealizadoSeguro / Math.max(metaTotalSeguro, 1)) * 100);
          
          const isConcluida = meta.concluida === true || jaRealizadoSeguro >= metaTotalSeguro; 
          const dataFimISO = normalizarDataISO(meta.dataFim);
          const prazoFinalISO = normalizarDataISO(meta.prazoFinal);
          const concluidaComAtraso = isConcluida && dataFimISO && prazoFinalISO && dataFimISO > prazoFinalISO;
          const statusTexto = concluidaComAtraso ? 'Concluída com atraso' : isConcluida ? 'Concluída' : 'Em Progresso';
          const corTag = concluidaComAtraso
            ? 'bg-red-50 dark:bg-red-950/40 text-feedback-danger'
            : isConcluida 
            ? 'bg-green-50 dark:bg-green-950/40 text-feedback-success' 
            : 'bg-blue-50 dark:bg-blue-950/40 text-brand-lightBlue';

          return (
            <div key={meta.id || index} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <h3 className="text-lg font-bold line-clamp-2 dark:text-white">{String(meta.nome || 'Meta sem nome')}</h3>
                  <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md font-bold whitespace-nowrap ${corTag}`}>
                    {statusTexto}
                  </span>
                </div>
                
                <div className="flex justify-between items-end mb-2">
                  <span className="text-2xl font-black text-gray-800 dark:text-gray-100">
                    {jaRealizadoSeguro} <span className="text-sm font-medium text-gray-400">/ {metaTotalSeguro} {String(meta.unidade || '')}</span>
                  </span>
                  
                  <div className="flex flex-col items-end gap-0.5 text-xs font-semibold">
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <FiClock size={12} /> Início: {formatarDataSegura(meta.dataInicio)}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-brand-lightBlue dark:text-blue-400 font-bold">
                      <FiCalendar size={13} /> Prazo: {formatarDataSegura(meta.prazoFinal)}
                    </span>
                    {dataFimISO && (
                      <span className="flex items-center gap-1 text-[11px] text-feedback-success">
                        <FiCheckCircle size={12} /> Concluída em: {formatarDataSegura(meta.dataFim)}
                      </span>
                    )}
                  </div>
                </div>
                
                <ProgressBar titulo="Progresso" progresso={progressoPct || 0} />
              </div>

              <div className="flex justify-end gap-1 mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button 
                  type="button"
                  onClick={() => handleIniciarEdicao(meta)} 
                  className="p-2 text-brand-lightBlue hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl transition-colors"
                >
                  <FiEdit size={16} />
                </button>
                <button 
                  type="button"
                  onClick={() => handleExcluirMeta(meta.id)} 
                  className="p-2 text-feedback-danger hover:bg-red-50 dark:hover:bg-red-950 rounded-xl transition-colors"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}

        {Array.isArray(metas) && metas.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400 text-sm">
            Nenhuma meta cadastrada ainda. Crie sua primeira meta!
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form onSubmit={handleSalvar} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-md space-y-4 animate-in zoom-in-95">
            <h2 className="text-xl font-bold dark:text-white">{editId ? 'Atualizar Meta' : 'Nova Meta'}</h2>
            
            <input 
              type="text" 
              placeholder="Título da Meta (Ex: Curso de Java)" 
              required 
              value={formData.nome} 
              onChange={e => setFormData({...formData, nome: e.target.value})} 
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all dark:text-white" 
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Já realizado</label>
                <input 
                  type="number" 
                  min="0" 
                  max={formData.metaTotal} 
                  required 
                  value={formData.jaRealizado} 
                  onChange={e => setFormData({...formData, jaRealizado: e.target.value})} 
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all dark:text-white" 
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Meta Total</label>
                <input 
                  type="number" 
                  min="1" 
                  required 
                  value={formData.metaTotal} 
                  onChange={e => setFormData({...formData, metaTotal: e.target.value})} 
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all dark:text-white" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Unidade (ex: Horas)</label>
                <input 
                  type="text" 
                  placeholder="Aulas, Páginas..." 
                  required 
                  value={formData.unidade} 
                  onChange={e => setFormData({...formData, unidade: e.target.value})} 
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all dark:text-white" 
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1 block">Prazo Final</label>
                <input 
                  type="date" 
                  required 
                  value={formData.prazoFinal} 
                  onChange={e => setFormData({...formData, prazoFinal: e.target.value})} 
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all dark:text-white" 
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
              <button 
                type="button" 
                onClick={() => setShowModal(false)} 
                className="px-4 py-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-medium transition-all active:scale-[0.98]"
              >
                Salvar Meta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}