import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Splash() {
  const navigate = useNavigate();
  const { user } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        navigate('/app');
      } else {
        navigate('/login');
      }
    }, 2500); // 2.5 segundos de Splash
    return () => clearTimeout(timer);
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark flex flex-col items-center justify-center space-y-6">
      <div className="w-20 h-20 rounded-2xl bg-brand-blue flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-blue-500/20 animate-bounce">
        🎯
      </div>
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black tracking-tight text-brand-blue dark:text-white">EduHabits</h1>
        <p className="text-sm text-gray-400">Apoio ao Desenvolvimento de Hábitos de Aprendizagem</p>
      </div>
      
      {/* Spinner Customizado */}
      <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden relative">
        <div className="absolute top-0 left-0 bottom-0 bg-brand-blue w-1/2 rounded-full animate-infinite-scroll" style={{ animation: 'shimmer 1.5s infinite linear' }}></div>
      </div>
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}