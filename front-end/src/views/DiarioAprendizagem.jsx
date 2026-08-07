import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { anotacaoService } from '../services/anotacaoService';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiBookmark, FiCheckCircle } from 'react-icons/fi';

// 🌟 Importando o Jodit (Visual de Google Docs e super estável)
import JoditEditor from 'jodit-react';

export default function DiarioAprendizagem() {
  const { user } = useApp(); 
  const [anotacoes, setAnotacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');

  // 🌟 CONFIGURAÇÃO MÁGICA: Aqui deixamos só o essencial e ativamos as cores!
  const configuracaoJodit = useMemo(() => ({
    readonly: false,
    placeholder: 'Desenvolva suas ideias, resumos ou anotações aqui...',
    toolbarAdaptive: false, // Evita que os botões se escondam
    height: 350,
    // Deixando apenas os botões úteis na barra
    buttons: [
      'bold', 'italic', 'underline', '|', 
      'brush', // 🎨 O Pincel é o que muda a cor do texto e do fundo!
      '|', 
      'ul', 'ol', '|', 
      'eraser' // Limpa a formatação
    ],
    // Removendo aquelas barras de status chatas do rodapé
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false
  }), []);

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

  const mostrarFeedback = (texto) => {
    setMensagemSucesso(texto);
    setTimeout(() => setMensagemSucesso(''), 2500);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    const textoLimpo = conteudo.replace(/(<([^>]+)>)/gi, "").trim();
    if (!titulo.trim() || !textoLimpo) return;

    const dadosParaSalvar = { titulo, conteudo };

    try {
      if (editId) {
        await anotacaoService.editar(editId, dadosParaSalvar);
        mostrarFeedback('Anotação atualizada! ✨');
      } else {
        await anotacaoService.criar(user.id, dadosParaSalvar);
        mostrarFeedback('Nova anotação salva! ✨');
      }

      await carregarAnotacoes();
      setTitulo('');
      setConteudo('');
      setShowEditor(false);
    } catch (error) {
      alert("Erro ao salvar anotação: " + error.message);
    }
  };

  const handleExcluir = async (id) => {
    if (!window.confirm("Excluir esta anotação permanentemente?")) return;
    try {
      await anotacaoService.excluir(id);
      setAnotacoes(prev => prev.filter(a => a.id !== id));
      mostrarFeedback('Anotação excluída!');
    } catch (error) {
      alert("Erro ao excluir anotação.");
    }
  };

  const handleToggleFixar = async (id) => {
    try {
      setAnotacoes(prev => prev.map(a => a.id === id ? { ...a, fixada: !a.fixada } : a));
      await anotacaoService.toggleFixar(id);
    } catch (error) {
      alert("Erro ao fixar/desfixar.");
      await carregarAnotacoes();
    }
  };

  const handleAbrirEditar = (anotacao) => {
    setEditId(anotacao.id);
    setTitulo(anotacao.titulo);
    setConteudo(anotacao.conteudo);
    setShowEditor(true);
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
      
      {mensagemSucesso && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="bg-gray-900/85 backdrop-blur-md dark:bg-gray-100/90 text-white dark:text-gray-900 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 text-sm font-medium tracking-wide animate-in fade-in zoom-in-95 duration-300">
            <FiCheckCircle size={18} className="text-green-400 dark:text-green-600" />
            {mensagemSucesso}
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
                className="text-sm mt-4 text-gray-600 dark:text-gray-300 line-clamp-4 prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: nota.conteudo }}
              />
            </div>

            <div className="flex justify-end gap-1 mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => handleAbrirEditar(nota)} 
                className="p-2 text-brand-lightBlue hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl transition-colors"
              >
                <FiEdit2 size={15} />
              </button>
              <button 
                onClick={() => handleExcluir(nota.id)} 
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
            className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-3xl h-[85vh] flex flex-col justify-between border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95"
          >
            <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
              <h2 className="text-xl font-bold">{editId ? 'Editar Anotação' : 'Nova Anotação no Diário'}</h2>
              
              <Input 
                type="text" 
                placeholder="Título da anotação..." 
                required 
                value={titulo} 
                onChange={e => setTitulo(e.target.value)} 
                className="text-base font-semibold"
              />

              {/* 🌟 Nosso Jodit configurado, limpo e à prova de bugs */}
              <div className="flex-1 overflow-hidden border border-gray-200 dark:border-gray-700 rounded-xl bg-white text-black">
                <JoditEditor
                  value={conteudo}
                  config={configuracaoJodit}
                  onChange={newContent => setConteudo(newContent)}
                />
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