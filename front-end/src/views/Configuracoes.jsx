import React from 'react';
import { useApp } from '../context/AppContext';
import { FiAlertTriangle, FiInfo, FiHelpCircle } from 'react-icons/fi';

export default function Configuracoes() {
  const { resetDados } = useApp();

  const handleReset = () => {
    if (confirm("ATENÇÃO: Isso apagará todas as metas, hábitos e históricos salvos no LocalStorage. Deseja continuar?")) {
      resetDados();
      window.location.href = '/';
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Configurações do Sistema</h1>
        <p className="text-gray-400">Preferências, documentação de ajuda externa e manutenção da plataforma.</p>
      </div>

      {/* Box Sobre o Projeto */}
      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft space-y-3">
        <h3 className="font-bold flex items-center gap-2"><FiInfo className="text-brand-lightBlue" /> Sobre o Projeto</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          Este sistema foi construído como Front-End de TCC focado na experiência de arquitetura web modular, utilizando persistência estruturada em Web Storage API (LocalStorage), design de interface adaptável com Tailwind CSS e painéis de dados analíticos gerados no cliente.
        </p>
      </div>

      {/* Manutenção de Dados */}
      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-red-100 dark:border-red-950/40 space-y-4">
        <div className="flex items-center gap-3 text-feedback-danger">
          <FiAlertTriangle size={24} />
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-100">Zona de Perigo</h3>
            <p className="text-xs text-gray-400">Ações destrutivas que removem dados locais.</p>
          </div>
        </div>
        
        <p className="text-xs text-gray-500">Útil para limpar a base e reiniciar a simulação de novos hábitos para a apresentação da banca.</p>
        
        <button onClick={handleReset} className="px-4 py-2.5 bg-feedback-danger hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all">
          Resetar Todos os Dados do LocalStorage
        </button>
      </div>
    </div>
  );
}