import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLocation } from 'react-router-dom';
import { FiSun, FiMoon, FiSearch } from 'react-icons/fi';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  // Gera o nome do Breadcrumb de forma inteligente com base na rota ativa
  const extrairBreadcrumb = () => {
    const segment = location.pathname.split('/').pop();
    if (segment === 'app' || !segment) return 'Dashboard';
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  return (
    <header className="h-16 bg-white dark:bg-brand-cardDark border-b border-gray-100 dark:border-gray-800 px-6 flex items-center justify-between z-10">
      {/* Seção Esquerda: Breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-gray-400 text-sm">App</span>
        <span className="text-gray-300 dark:text-gray-700">/</span>
        <span className="font-semibold text-sm">{extrairBreadcrumb()}</span>
      </div>

      {/* Seção Direita: Busca e Tema */}
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block w-64">
          <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
          <input type="text" placeholder="Pesquisa rápida..." className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-gray-100 dark:border-gray-800 bg-brand-bgLight dark:bg-brand-bgDark focus:outline-none" />
        </div>

        {/* Toggle Dark/Light Mode */}
        <button onClick={toggleTheme} className="p-2 rounded-xl bg-brand-bgLight dark:bg-brand-bgDark text-gray-600 dark:text-gray-300 transition-colors">
          {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
      </div>
    </header>
  );
}