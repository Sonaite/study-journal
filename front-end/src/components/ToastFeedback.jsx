import React, { useEffect } from 'react';
import { FiCheckCircle, FiInfo, FiAward } from 'react-icons/fi';

export default function ToastFeedback({ tipo = 'sucesso', mensagem, visivel, onClose }) {
  useEffect(() => {
    if (visivel) {
      // 3 segundos na tela
      const timer = setTimeout(() => onClose(), 3000); 
      return () => clearTimeout(timer);
    }
  }, [visivel, onClose]);

  if (!visivel) return null;

  const config = {
    sucesso: { 
      style: 'bg-emerald-500/15 border-emerald-500/20 text-emerald-700 dark:text-emerald-400', 
      icon: <FiCheckCircle size={18} /> 
    },
    erro: { 
      style: 'bg-rose-500/15 border-rose-500/20 text-rose-700 dark:text-rose-400', 
      icon: <FiInfo size={18} /> 
    },
    meta: { 
      style: 'bg-blue-500/15 border-blue-500/20 text-blue-700 dark:text-blue-400', 
      icon: <FiAward size={18} /> 
    },
    streak: { 
      style: 'bg-orange-500/15 border-orange-500/20 text-orange-700 dark:text-orange-400', 
      // 🌟 Usando emoji nativo em vez de ícone importado!
      icon: <span className="text-lg animate-bounce">🔥</span> 
    }
  };

  const temaAtual = config[tipo] || config.sucesso;

  return (
    <div className="fixed top-6 right-6 z-[9999] animate-in slide-in-from-right-8 fade-in duration-300">
      <div className={`backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold tracking-wide border ${temaAtual.style}`}>
        {temaAtual.icon}
        <span>{mensagem}</span>
      </div>
    </div>
  );
}