import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiBookmark } from 'react-icons/fi';

export default function DiarioAprendizagem() {
  const { anotacoes, addAnotacao, updateAnotacao, deleteAnotacao, toggleFixarAnotacao } = useApp();
  const [busca, setBusca] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({ titulo: '', conteudo: '' });

  // Filtragem por título
  const anotacoesFiltradas = anotacoes.filter(a => 
    a.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  // Separação e ordenação (Fixadas no topo, normais abaixo por ordem de ID/Data decrescente)
  const fixadas = anotacoesFiltradas.filter(a => a.fixada).sort((a, b) => b.id - a.id);
  const normais = anotacoesFiltradas.filter(a => !a.fixada).sort((a, b) => b.id - a.id);
  const listaFinal = [...fixadas, ...normais];

  const handleSalvar = (e) => {
    e.preventDefault();
    if (!formData.titulo.trim() || !formData.conteudo.trim()) return;

    if (editId) {
      updateAnotacao(editId, formData);
      setEditId(null);
    } else {
      addAnotacao(formData);
    }

    setFormData({ titulo: '', conteudo: '' });
    setShowEditor(false);
  };

  const handleAbrirEditar = (anotacao) => {
    setEditId(anotacao.id);
    setFormData({ titulo: anotacao.titulo, conteudo: anotacao.conteudo });
    setShowEditor(true);
  };

  return (
    <div className="p-6 space-y-6 fade-in">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Diário de Aprendizagem</h1>
          <p className="text-gray-400 text-sm">Registre insights, resumos e reflexões sobre sua evolução.</p>
        </div>
        <Button onClick={() => { setEditId(null); setFormData({ titulo: '', conteudo: '' }); setShowEditor(true); }}>
          <FiPlus /> Nova Anotação
        </Button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft relative flex items-center">
        <FiSearch className="absolute left-7 text-gray-400" size={18} />
        <Input 
          type="text" 
          placeholder="Pesquisar nas minhas anotações por título..." 
          value={busca} 
          onChange={e => setBusca(e.target.value)} 
          className="pl-10 border-none bg-brand-bgLight dark:bg-brand-bgDark/50 focus:ring-1"
        />
      </div>

      {/* Grid de Cards das Anotações */}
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
                  onClick={() => toggleFixarAnotacao(nota.id)} 
                  className={`p-1.5 rounded-lg transition-colors ${
                    nota.fixada ? 'text-brand-lightBlue bg-blue-50 dark:bg-blue-950/50' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                  title={nota.fixada ? "Desfixar anotação" : "Fixar no topo"}
                >
                  <FiBookmark className={nota.fixada ? "fill-current" : ""} size={16} />
                </button>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Modificado em: {nota.data}</p>
              
              <p className="text-sm mt-4 text-gray-600 dark:text-gray-300 line-clamp-4 whitespace-pre-line">
                {nota.conteudo}
              </p>
            </div>

            {/* Ações Inferiores */}
            <div className="flex justify-end gap-1 mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => handleAbrirEditar(nota)} 
                className="p-2 text-brand-lightBlue hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl transition-colors"
              >
                <FiEdit2 size={15} />
              </button>
              <button 
                onClick={() => { if(confirm("Excluir esta anotação permanentemente?")) deleteAnotacao(nota.id) }} 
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

      {/* Editor Tela Ampla (Modal Customizado) */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form 
            onSubmit={handleSalvar} 
            className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-3xl h-[85vh] flex flex-col justify-between border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95"
          >
            <div className="space-y-4 flex-1 flex flex-col">
              <h2 className="text-xl font-bold">{editId ? 'Editar Anotação' : 'Nova Anotação no Diário'}</h2>
              
              <Input 
                type="text" 
                placeholder="Título da anotação..." 
                required 
                value={formData.titulo} 
                onChange={e => setFormData({ ...formData, titulo: e.target.value })} 
                className="text-base font-semibold"
              />

              <textarea 
                placeholder="Desenvolva suas ideias, resumos ou anotações aqui..." 
                required
                value={formData.conteudo} 
                onChange={e => setFormData({ ...formData, conteudo: e.target.value })} 
                className="w-full flex-1 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all resize-none placeholder:text-gray-400 text-gray-800 dark:text-white"
              />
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