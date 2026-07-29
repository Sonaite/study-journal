import React, { useEffect } from 'react';
import { FiCheckCircle, FiAlertCircle, FiFlame, FiAward } from 'react-icons/fi';

export default function ToastFeedback({ tipo = 'sucesso', mensagem, visivel, onClose }) {
  useEffect(() => {
    if (visivel) {
      const timer = setTimeout(() => onClose(), 4000);
      return () => clearTimeout(timer);
    }
  }, [visivel, onClose]);

  if (!visivel) return null;

  const config = {
    sucesso: { bg: 'bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-900/50 text-feedback-success', icon: <FiCheckCircle size={18} /> },
    meta: { bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50 text-brand-lightBlue', icon: <FiAward size={18} /> },
    streak: { bg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900/50 text-feedback-warning', icon: <FiFlame size={18} className="animate-bounce" /> },
    erro: { bg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50 text-feedback-danger', icon: <FiAlertCircle size={18} /> }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full font-medium transition-all duration-300 transform translate-y-0 fade-in">
      <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-soft ${config[tipo].bg}`}>
        {config[tipo].icon}
        <span className="text-sm">{mensagem}</span>
      </div>
    </div>
  );
}