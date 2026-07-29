import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

import Splash from '../views/Splash';
import Login from '../views/Login';
import Cadastro from '../views/Cadastro';
import Onboarding from '../views/Onboarding';
import DashboardLayout from '../layouts/DashboardLayout';
import Dashboard from '../views/Dashboard';
import Metas from '../views/Metas';
import Habitos from '../views/Habitos';
import RegistroEstudos from '../views/RegistroEstudos';
import DiarioAprendizagem from '../views/DiarioAprendizagem';
import Calendario from '../views/Calendario';
import Estatisticas from '../views/Estatisticas';
import Conquistas from '../views/Conquistas';
import Historico from '../views/Historico';
import Perfil from '../views/Perfil';
import Configuracoes from '../views/Configuracoes';

export default function AppRoutes() {
  const { user } = useApp();

  // Protetor de rotas privadas
  const PrivateRoute = ({ children }) => {
    return user?.nome || user?.email ? children : <Navigate to="/login" replace />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/onboarding" element={<PrivateRoute><Onboarding /></PrivateRoute>} />
        
        {/* Rotas internas dentro do Menu Lateral */}
        <Route path="/app" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="metas" element={<Metas />} />
          <Route path="habitos" element={<Habitos />} />
          <Route path="registro" element={<RegistroEstudos />} />
          <Route path="diario" element={<DiarioAprendizagem />} />
          <Route path="calendario" element={<Calendario />} />
          <Route path="estatisticas" element={<Estatisticas />} />
          <Route path="conquistas" element={<Conquistas />} />
          <Route path="historico" element={<Historico />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}