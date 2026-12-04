import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { StudyTimerProvider } from '../context/StudyTimerContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useApp();

  return (
    <StudyTimerProvider key={`${typeof user?.id}:${user?.id ?? 'anonymous'}`}>
      <div className="h-dvh flex overflow-hidden bg-brand-bgLight dark:bg-brand-bgDark transition-colors duration-300">
        {/* Menu Lateral */}
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

        {/* Bloco de Conteúdo Principal */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
          <main className="flex-1 min-h-0 overflow-y-auto max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </StudyTimerProvider>
  );
}