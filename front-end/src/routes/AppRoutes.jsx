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
import Historico from '../views/Historico';
import Configuracoes from '../views/Configuracoes';

function PrivateRoute({ children }) {
  const { user, sessionLoading, sessionError } = useApp();

  if (sessionLoading) {
    return <div role="status" className="p-6 text-center text-gray-500">Validando sua sessão...</div>;
  }
  if (sessionError) {
    return <div role="alert" className="p-6 text-center text-red-600">{sessionError}</div>;
  }
  return user?.nome || user?.email ? children : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/onboarding" element={<PrivateRoute><Onboarding /></PrivateRoute>} />
        
        <Route path="/app" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="metas" element={<Metas />} />
          <Route path="habitos" element={<Habitos />} />
          <Route path="registro" element={<RegistroEstudos />} />
          <Route path="diario" element={<DiarioAprendizagem />} />
          <Route path="calendario" element={<Calendario />} />
          <Route path="estatisticas" element={<Estatisticas />} />
          <Route path="historico" element={<Historico />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}