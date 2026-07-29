import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FiTrash2, FiClock, FiSearch } from 'react-icons/fi';

export default function Historico() {
  const { historico, deleteRegistro } = useApp();
  const [busca, setBusca] = useState('');

  const historicoFiltrado = historico.filter(reg =>
    reg.disciplina.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Histórico de Estudos</h1>
        <p className="text-gray-400">Consulte todas as suas sessões anteriores catalogadas no sistema.</p>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft relative flex items-center">
        <FiSearch className="absolute left-7 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Pesquisar por disciplina..." 
          value={busca} 
          onChange={e => setBusca(e.target.value)} 
          className="w-full pl-10 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-brand-bgLight dark:bg-brand-bgDark/50 text-sm focus:outline-none"
        />
      </div>

      {/* Lista de Registros */}
      <div className="space-y-4">
        {historicoFiltrado.slice().reverse().map(reg => (
          <div key={reg.id} className="flex items-center justify-between bg-white dark:bg-brand-cardDark p-5 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-brand-blue rounded-2xl">
                <FiClock size={22} />
              </div>
              <div>
                <h3 className="font-bold text-base text-gray-800 dark:text-gray-100">{reg.disciplina}</h3>
                <p className="text-xs text-gray-400 font-medium">
                  {reg.data ? reg.data.split('-').reverse().join('/') : 'Data desconhecida'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="font-black text-lg block text-gray-800 dark:text-gray-100">
                  {reg.duracaoReal || `${(reg.tempoEstudado * 60).toFixed(0)} min`}
                </span>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                  reg.dificuldade === 'Difícil' ? 'bg-red-50 text-feedback-danger' : 
                  reg.dificuldade === 'Fácil' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  {reg.dificuldade || 'Normal'}
                </span>
              </div>

              <button 
                onClick={() => { if(confirm("Deseja excluir este registro do histórico?")) deleteRegistro(reg.id) }} 
                className="p-2 text-gray-400 hover:text-feedback-danger hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors"
                title="Excluir registro"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          </div>
        ))}

        {historicoFiltrado.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-brand-cardDark rounded-custom border border-dashed border-gray-200 dark:border-gray-800">
            <p className="text-gray-400 text-sm">Nenhum registro de estudo encontrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
/*import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FiTrash2, FiDownload } from 'react-icons/fi';

export default function Historico() {
  const { historico, deleteRegistro } = useApp();
  const [filtroDisciplina, setFiltroDisciplina] = useState('');

  const registrosFiltrados = historico.filter(r => 
    r.disciplina.toLowerCase().includes(filtroDisciplina.toLowerCase())
  );

  const exportarDados = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(historico, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "historico_estudos.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Histórico Completo</h1>
          <p className="text-gray-400">Todos os seus registros de estudo catalogados.</p>
        </div>
        <button onClick={exportarDados} className="bg-gray-200 dark:bg-gray-800 hover:opacity-80 px-4 py-2 rounded-xl flex items-center gap-2 transition-all text-sm font-semibold">
          <FiDownload /> Exportar Dados
        </button>
      </div>

      <div className="bg-white dark:bg-brand-cardDark rounded-custom shadow-soft overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <input type="text" placeholder="Filtrar por disciplina..." value={filtroDisciplina} onChange={e => setFiltroDisciplina(e.target.value)} className="w-full max-w-sm p-2 rounded-xl border dark:border-gray-700 bg-transparent text-sm" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <th className="p-4">Data</th>
                <th className="p-4">Disciplina</th>
                <th className="p-4">Tempo</th>
                <th className="p-4">Dificuldade</th>
                <th className="p-4">Humor</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
              {registrosFiltrados.map(reg => (
                <tr key={reg.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="p-4 font-medium">{reg.data}</td>
                  <td className="p-4">{reg.disciplina}</td>
                  <td className="p-4 font-semibold text-brand-lightBlue">{reg.tempoEstudado}h</td>
                  <td className="p-4">{reg.dificuldade}</td>
                  <td className="p-4">{reg.humor}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => { if(confirm("Excluir registro?")) deleteRegistro(reg.id) }} className="text-feedback-danger p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
              {registrosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center p-8 text-gray-400">Nenhum registro encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}*/