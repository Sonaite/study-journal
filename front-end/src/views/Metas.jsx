import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { metaService } from '../services/metaService';
import { FiPlus, FiTrash2, FiEdit, FiCalendar } from 'react-icons/fi';
import ProgressBar from '../components/ProgressBar'; // Certifique-se que o caminho está correto

export default function Metas() {
  const { user } = useApp();
  const [metas, setMetas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  
  // Estados de controle do Modal (CRUD)
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // Estado do formulário espelhado com os atributos corretos do banco Java
  const [formData, setFormData] = useState({
    nome: '',
    jaRealizado: 0,
    metaTotal: 100,
    unidade: 'Horas',
    prazoFinal: ''
  });

  // 🔄 BUSCAR: Carrega as metas do banco ao entrar na tela
  useEffect(() => {
    if (user?.id) {
      carregarMetas();
    }
  }, [user]);

  const carregarMetas = async () => {
    try {
      const dados = await metaService.listarPorUsuario(user.id);
      setMetas(dados || []);
    } catch (error) {
      console.error("Erro ao buscar metas:", error);
      setMetas([]);
    } finally {
      setCarregando(false);
    }
  };

  // 🚀 SALVAR (CRIAR OU EDITAR): Roda ao submeter o formulário do Modal
  const handleSalvar = async (e) => {
    e.preventDefault();
    
    // Validação de segurança básica antes do envio
    if (formData.jaRealizado > formData.metaTotal) {
      alert("O valor realizado não pode ser maior que o total da meta!");
      return;
    }

    try {
      if (editId) {
        // Fluxo de Atualização (PUT)
        const metaParaAtualizar = metas.find(m => m.id === editId);
        const dadosAtualizados = {
          ...metaParaAtualizar,
          nome: formData.nome,
          jaRealizado: formData.jaRealizado,
          metaTotal: formData.metaTotal,
          unidade: formData.unidade,
          prazoFinal: formData.prazoFinal || null
        };
        
        const resultado = await metaService.editar(editId, dadosAtualizados);
        setMetas(metas.map(m => m.id === editId ? resultado : m));
      } else {
        // Fluxo de Criação (POST + PUT incremental)
        const novaMeta = await metaService.criar({
          nome: formData.nome,
          usuarioId: user.id
        });

        // Atualiza os dados extras no banco
        const resultado = await metaService.editar(novaMeta.id, {
          ...novaMeta,
          jaRealizado: formData.jaRealizado,
          metaTotal: formData.metaTotal,
          unidade: formData.unidade,
          prazoFinal: formData.prazoFinal || null
        });

        setMetas([...metas, resultado]);
      }

      setShowModal(false);
      setFormData({ nome: '', jaRealizado: 0, metaTotal: 100, unidade: 'Horas', prazoFinal: '' });
    } catch (error) {
      alert("Erro ao salvar meta: " + error.message);
    }
  };

  // ✏️ ABRIR MODAL PARA EDIÇÃO
  const handleIniciarEdicao = (meta) => {
    setEditId(meta.id);
    setFormData({
      nome: meta.nome,
      jaRealizado: meta.jaRealizado,
      metaTotal: meta.metaTotal,
      unidade: meta.unidade,
      prazoFinal: meta.prazoFinal || ''
    });
    setShowModal(true);
  };

  // ❌ EXCLUIR: Deleta a meta permanentemente
  const handleExcluirMeta = async (metaId) => {
    if (!window.confirm("Excluir meta permanentemente?")) return;

    try {
      await metaService.excluir(metaId);
      setMetas(metas.filter(m => m.id !== metaId));
    } catch (error) {
      alert("Erro ao deletar meta.");
    }
  };

  if (carregando) {
    return <div className="p-6 text-gray-400">Carregando suas metas...</div>;
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Metas</h1>
          <p className="text-gray-400">Acompanhe seu progresso de forma quantitativa.</p>
        </div>
        <button 
          type="button"
          onClick={() => { 
            setEditId(null); 
            setFormData({ nome: '', jaRealizado: 0, metaTotal: 100, unidade: 'Horas', prazoFinal: '' }); 
            setShowModal(true); 
          }} 
          className="bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all active:scale-[0.98]"
        >
          <FiPlus /> Nova Meta
        </button>
      </div>

      {/* RENDERIZAÇÃO DOS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metas.map(meta => {
          // Calcula a porcentagem com base nas variáveis do MySQL
          const progressoPct = meta.metaTotal > 0 ? Math.round((meta.jaRealizado / meta.metaTotal) * 100) : 0;
          
          const isConcluida = meta.concluida; // Mapeado da flag booleana gerada no Java
          const statusTexto = isConcluida ? 'Concluída' : 'Em Progresso';
          const corTag = isConcluida 
            ? 'bg-green-50 dark:bg-green-950/40 text-feedback-success' 
            : 'bg-blue-50 dark:bg-blue-950/40 text-brand-lightBlue';

          return (
            <div key={meta.id} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <h3 className="text-lg font-bold line-clamp-2 dark:text-white">{meta.nome}</h3>
                  <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md font-bold whitespace-nowrap ${corTag}`}>
                    {statusTexto}
                  </span>
                </div>
                
                <div className="flex justify-between items-end mb-2">
                  <span className="text-2xl font-black text-gray-800 dark:text-gray-100">
                    {meta.jaRealizado} <span className="text-sm font-medium text-gray-400">/ {meta.metaTotal} {meta.unidade}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
                    <FiCalendar /> {meta.prazoFinal ? meta.prazoFinal.split('-').reverse().join('/') : 'Sem prazo'}
                  </span>
                </div>
                
                <ProgressBar titulo="Progresso" progresso={progressoPct} />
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

        {metas.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400 text-sm">
            Nenhuma meta cadastrada ainda. Crie sua primeira meta!
          </div>
        )}
      </div>

      {/* DIÁLOGO / MODAL FLUTUANTE (CREATE & UPDATE) */}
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
                  onChange={e => setFormData({...formData, jaRealizado: Number(e.target.value)})} 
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
                  onChange={e => setFormData({...formData, metaTotal: Number(e.target.value)})} 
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