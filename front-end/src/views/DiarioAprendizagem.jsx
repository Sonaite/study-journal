import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { anotacaoService } from '../services/anotacaoService';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { 
  FiPlus, FiSearch, FiEdit2, FiTrash2, FiBookmark, 
  FiCheckCircle, FiInfo, FiAlertTriangle 
} from 'react-icons/fi';
import EditorGoogleDocs from '../components/Editor';

export default function DiarioAprendizagem() {
  const { user } = useApp(); 
  const [anotacoes, setAnotacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // 🌟 NOVO: Sistema de Toast Flutuante (Sucesso e Erro/Exclusão)
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'success' });
  
  // 🌟 NOVO: Controle do Modal de Confirmação de Exclusão
  const [modalExclusao, setModalExclusao] = useState({ show: false, id: null });
  
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');

  useEffect(() => {
    if (user?.id) {
      carregarAnotacoes();
    }
  }, [user?.id]); 

  const carregarAnotacoes = async () => {
    try {
      const resposta = await anotacaoService.listarPorUsuario(user.id);
      const dados = resposta?.data !== undefined ? resposta.data : resposta;
      if (Array.isArray(dados)) {
        setAnotacoes(dados);
      } else {
        setAnotacoes([]);
      }
    } catch (error) {
      console.error("Erro ao buscar anotações:", error);
      setAnotacoes([]);
    }
  };

  // Função unificada para mostrar feedbacks bonitos
  const mostrarFeedback = (texto, tipo = 'success') => {
    setToast({ show: true, texto, tipo });
    setTimeout(() => setToast({ show: false, texto: '', tipo: 'success' }), 3000);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    
    // Limpa as tags HTML para verificar se o usuário realmente digitou algo
    const textoLimpo = conteudo.replace(/(<([^>]+)>)/gi, "").trim();

    // 🌟 Correção: Agora ele AVISA se algo estiver em branco, em vez de só ignorar!
    if (!titulo.trim() || !textoLimpo) {
      mostrarFeedback('Preencha o título e o conteúdo da anotação.', 'danger');
      return;
    }

    const dadosParaSalvar = { titulo, conteudo };

    try {
      if (editId) {
        await anotacaoService.editar(editId, dadosParaSalvar);
        mostrarFeedback('Anotação atualizada com sucesso! ✨', 'success');
      } else {
        await anotacaoService.criar(user.id, dadosParaSalvar);
        mostrarFeedback('Nova anotação salva! 🎉', 'success');
      }

      // Fecha o modal, limpa os campos e recarrega a lista
      setShowEditor(false);
      setTitulo('');
      setConteudo('');
      setEditId(null);
      await carregarAnotacoes();
      
    } catch (error) {
      mostrarFeedback("Erro ao salvar anotação.", 'danger');
    }
  };

  // 1. Abre o nosso modal bonito de confirmação (substitui o window.confirm)
  const solicitarExclusao = (id) => {
    setModalExclusao({ show: true, id });
  };

  // 2. Executa a exclusão de fato se o usuário confirmar
  const confirmarExclusao = async () => {
    try {
      await anotacaoService.excluir(modalExclusao.id);
      setAnotacoes(prev => prev.filter(a => a.id !== modalExclusao.id));
      setModalExclusao({ show: false, id: null });
      mostrarFeedback('Anotação excluída permanentemente.', 'danger');
    } catch (error) {
      mostrarFeedback("Erro ao excluir anotação.", 'danger');
      setModalExclusao({ show: false, id: null });
    }
  };

const handleToggleFixar = async (id) => {
    // 1. Procura a anotação que o usuário clicou
    const anotacaoAlvo = anotacoes.find(a => a.id === id);
    if (!anotacaoAlvo) return;

    // 2. Conta quantas anotações JÁ ESTÃO fixadas no momento
    const totalFixadas = anotacoes.filter(a => a.fixada).length;

    // 3. Se ela NÃO estiver fixada e o usuário tentar fixar a 5ª, BARRA a ação!
    if (!anotacaoAlvo.fixada && totalFixadas >= 4) {
      mostrarFeedback('Você só pode fixar no máximo 4 anotações no topo.', 'danger');
      return; // Para a execução aqui e não deixa fixar!
    }

    try {
      // Atualiza no estado local para resposta instantânea na tela
      setAnotacoes(prev => prev.map(a => a.id === id ? { ...a, fixada: !a.fixada } : a));
      
      // Envia a requisição PATCH para o back-end
      await anotacaoService.toggleFixar(id);
    } catch (error) {
      mostrarFeedback("Erro ao fixar anotação.", 'danger');
      await carregarAnotacoes(); // Restaura o estado original do banco se der erro
    }
  };

  const formatarData = (dataString) => {
    if (!dataString) return '';
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const anotacoesFiltradas = anotacoes.filter(a => 
    a.titulo?.toLowerCase().includes(busca.toLowerCase())
  );
  const fixadas = anotacoesFiltradas.filter(a => a.fixada).sort((a, b) => b.id - a.id);
  const normais = anotacoesFiltradas.filter(a => !a.fixada).sort((a, b) => b.id - a.id);
  const listaFinal = [...fixadas, ...normais];

  return (
    <div className="p-6 space-y-6 fade-in relative">
      
      {/* 🌟 TOAST NOTIFICATION (FLUTUANTE NO TOPO DIREITO) */}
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

      {/* 🌟 MODAL CUSTOMIZADO DE EXCLUSÃO (SUBSTITUI O ALERT DO JS) */}
      {modalExclusao.show && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-red-100 dark:border-red-900/30 animate-in zoom-in-95 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-red-500 mb-4">
              <FiAlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Excluir anotação?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Esta ação não pode ser desfeita. A anotação será apagada permanentemente do seu diário.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setModalExclusao({ show: false, id: null })}
                className="flex-1 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmarExclusao}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/30"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Diário de Aprendizagem</h1>
          <p className="text-gray-400 text-sm">Registre insights, resumos e reflexões sobre sua evolução.</p>
        </div>
        <Button onClick={() => { setEditId(null); setTitulo(''); setConteudo(''); setShowEditor(true); }}>
          <FiPlus /> Nova Anotação
        </Button>
      </div>

      <div className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft relative flex items-center border border-gray-100 dark:border-gray-800">
        <FiSearch className="absolute left-7 text-gray-400" size={18} />
        <Input 
          type="text" 
          placeholder="Pesquisar nas minhas anotações por título..." 
          value={busca} 
          onChange={e => setBusca(e.target.value)} 
          className="pl-10 border-none bg-brand-bgLight dark:bg-brand-bgDark/50 focus:ring-1 w-full"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listaFinal.map(nota => (
          <Card 
            key={nota.id} 
            className={`flex flex-col justify-between min-h-[200px] border transition-all ${
              nota.fixada 
                ? 'border-brand-lightBlue/40 bg-gradient-to-br from-white to-blue-50/10 dark:from-brand-cardDark dark:to-blue-950/5' 
                : 'border-gray-100 dark:border-gray-800'
            }`}
          >
            <div>
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-base line-clamp-1">{nota.titulo}</h3>
                <button 
                  onClick={() => handleToggleFixar(nota.id)} 
                  className={`p-1.5 rounded-lg transition-colors ${
                    nota.fixada ? 'text-brand-lightBlue bg-blue-50 dark:bg-blue-950/50' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                  title={nota.fixada ? "Desfixar anotação" : "Fixar no topo"}
                >
                  <FiBookmark className={nota.fixada ? "fill-current" : ""} size={16} />
                </button>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Modificado em: {formatarData(nota.dataAtualizacao)}</p>
              
              <div 
                className="text-sm mt-4 text-gray-600 dark:text-gray-300 line-clamp-4 max-w-none [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4"
                dangerouslySetInnerHTML={{ __html: nota.conteudo }}
              />
            </div>

            <div className="flex justify-end gap-1 mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => {
                  setEditId(nota.id);
                  setTitulo(nota.titulo);
                  setConteudo(nota.conteudo);
                  setShowEditor(true);
                }} 
                className="p-2 text-brand-lightBlue hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl transition-colors"
              >
                <FiEdit2 size={15} />
              </button>
              <button 
                onClick={() => solicitarExclusao(nota.id)} 
                className="p-2 text-feedback-danger hover:bg-red-50 dark:hover:bg-red-950 rounded-xl transition-colors"
              >
                <FiTrash2 size={15} />
              </button>
            </div>
          </Card>
        ))}

        {listaFinal.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400 text-sm">
            Nenhuma anotação encontrada. Crie uma nova para começar!
          </div>
        )}
      </div>

      {showEditor && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form 
            onSubmit={handleSalvar} 
            className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-4xl h-[85vh] flex flex-col justify-between border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95"
          >
            <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
              <h2 className="text-xl font-bold">{editId ? 'Editar Anotação' : 'Nova Anotação no Diário'}</h2>
              
              <Input 
                type="text" 
                placeholder="Título da anotação..." 
                required 
                value={titulo} 
                onChange={e => setTitulo(e.target.value)} 
                className="text-lg font-semibold border-none bg-gray-50 dark:bg-gray-800/50 focus:ring-1 rounded-xl"
              />

              <div className="flex-1 overflow-hidden flex flex-col">
                <EditorGoogleDocs conteudo={conteudo} setConteudo={setConteudo} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-4">
              <Button type="button" variant="secondary" onClick={() => setShowEditor(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Salvar no Diário
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}