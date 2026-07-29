import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FiGrid,
  FiTarget,
  FiActivity,
  FiCheckSquare,
  FiCalendar,
  FiBarChart2,
  FiClock,
  FiUser,
  FiSettings,
  FiChevronLeft,
  FiMenu,
  FiAward,
  FiBookOpen,
  FiLogOut
} from 'react-icons/fi';

export default function Sidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();
  const { resetDados } = useApp();

  const handleLogout = () => {
    resetDados();
    navigate('/login', { replace: true });
  };

  const menuItens = [
    { path: '/app', name: 'Dashboard', icon: <FiGrid /> },
    { path: '/app/metas', name: 'Metas', icon: <FiTarget /> },
    { path: '/app/habitos', name: 'Hábitos', icon: <FiCheckSquare /> },
    { path: '/app/registro', name: 'Registrar Estudo', icon: <FiClock /> },
    { path: '/app/diario', name: 'Diário', icon: <FiBookOpen /> },
    { path: '/app/calendario', name: 'Calendário', icon: <FiCalendar /> },
    { path: '/app/estatisticas', name: 'Estatísticas', icon: <FiBarChart2 /> },
    { path: '/app/conquistas', name: 'Conquistas', icon: <FiAward /> },
    { path: '/app/historico', name: 'Histórico', icon: <FiActivity /> },
    { path: '/app/perfil', name: 'Perfil', icon: <FiUser /> },
    { path: '/app/configuracoes', name: 'Configurações', icon: <FiSettings /> },
  ];

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} bg-white dark:bg-brand-cardDark border-r border-gray-100 dark:border-gray-800 transition-all duration-300 flex flex-col justify-between`}>
      <div>
        {/* Header da Sidebar */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100 dark:border-gray-800">
          {isOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-white font-bold">🎯</div>
              <span className="font-bold text-sm tracking-wide">EduHabits</span>
            </div>
          )}
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 mx-auto">
            {isOpen ? <FiChevronLeft size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        {/* Links de Navegação */}
        <nav className="p-3 space-y-1">
          {menuItens.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.path}
              end={item.path === '/app'}
              className={({ isActive }) => `flex items-center gap-4 px-3 py-3 rounded-xl transition-all font-medium text-sm ${
                isActive 
                  ? 'bg-brand-blue text-white shadow-md shadow-blue-600/10' 
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {isOpen && <span className="truncate">{item.name}</span>}
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all font-medium text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
          >
            <span className="text-lg"><FiLogOut /></span>
            {isOpen && <span className="truncate">Sair</span>}
          </button>
        </nav>
      </div>

      <div className="p-4 border-t border-gray-100 dark:border-gray-800 text-center text-xs text-gray-400">
        {isOpen && <p>TCC © 2026</p>}
      </div>
    </div>
  );
}