import { useState } from 'react';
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
  FiSettings,
  FiChevronLeft,
  FiMenu,
  FiBookOpen,
  FiLogOut,
  FiUser
} from 'react-icons/fi';

export default function Sidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();
  const { user, logout } = useApp();
  const [menuAberto, setMenuAberto] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      window.alert(`Não foi possível encerrar a sessão: ${error.message}`);
    }
  };

  const menuItens = [
    { path: '/app', name: 'Dashboard', icon: <FiGrid /> },
    { path: '/app/metas', name: 'Metas', icon: <FiTarget /> },
    { path: '/app/habitos', name: 'Hábitos', icon: <FiCheckSquare /> },
    { path: '/app/registro', name: 'Registrar Estudo', icon: <FiClock /> },
    { path: '/app/diario', name: 'Anotações', icon: <FiBookOpen /> },
    { path: '/app/calendario', name: 'Calendário', icon: <FiCalendar /> },
    { path: '/app/estatisticas', name: 'Estatísticas', icon: <FiBarChart2 /> },
    { path: '/app/historico', name: 'Histórico', icon: <FiActivity /> },
  ];

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} h-full shrink-0 bg-white dark:bg-brand-cardDark border-r border-gray-100 dark:border-gray-800 transition-all duration-300 flex flex-col relative`}>
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Header da Sidebar */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100 dark:border-gray-800">
          {isOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-white font-bold">🎯</div>
              <span className="font-bold text-sm tracking-wide">Study Journal</span>
            </div>
          )}
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 mx-auto">
            {isOpen ? <FiChevronLeft size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        {/* Links de Navegação */}
        <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-1">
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
        </nav>
      </div>

      {/* ================= RODAPÉ: MENU FLUTUANTE DE PERFIL ================= */}
      <div className="shrink-0 p-3 border-t border-gray-100 dark:border-gray-800 relative">
        
        {menuAberto && (
          <div className="fixed inset-0 z-40" onClick={() => setMenuAberto(false)}></div>
        )}

        {menuAberto && isOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            
            <div className="p-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold flex-shrink-0 text-sm">
                {user?.nome ? user.nome.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate text-gray-800 dark:text-gray-100">
                  {user?.nome || 'Estudante'}
                </p>
                <p className="text-[10px] text-gray-400 truncate">
                  {user?.email || 'estudante@eduhabits.com'}
                </p>
              </div>
            </div>

            <div className="p-1.5 space-y-0.5">
              <button 
                onClick={() => {
                  setMenuAberto(false);
                  navigate('/app/configuracoes');
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                <FiSettings size={15} /> Configurações
              </button>
            </div>

            <div className="p-1.5 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
              >
                <FiLogOut size={15} /> Sair da conta
              </button>
            </div>
          </div>
        )}

        <button 
          onClick={() => {
            if (isOpen) {
              setMenuAberto(!menuAberto);
            } else {
              setIsOpen(true);
            }
          }}
          className={`w-full flex items-center gap-3 p-2 rounded-xl transition-colors ${
            menuAberto ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-brand-blue/10 dark:bg-blue-900/30 text-brand-blue dark:text-blue-400 flex items-center justify-center font-bold text-sm flex-shrink-0">
            {user?.nome ? user.nome.charAt(0).toUpperCase() : <FiUser />}
          </div>
          
          {isOpen && (
            <div className="text-left flex-1 overflow-hidden">
              <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">
                {user?.nome || 'Meu Perfil'}
              </p>
              <p className="text-[10px] text-gray-400 truncate">Gerenciar Conta</p>
            </div>
          )}
        </button>

      </div>
    </div>
  );
}