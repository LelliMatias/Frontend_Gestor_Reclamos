import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import FeedbackPage from './pages/public/FeedbackPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ReclamosPage from './pages/reclamos/ReclamosPage';
import ReclamoDetallePage from './pages/reclamos/ReclamoDetallePage';
import ClientesPage from './pages/clientes/ClientesPage';
import ProyectosPage from './pages/proyectos/ProyectosPage';
import ReportesPage from './pages/reportes/ReportesPage';
import UsuariosPage from './pages/usuarios/UsuariosPage';
import DashboardLayout from './components/layout/DashboardLayout';
import { RoleRoute } from './components/auth/RoleRoute';
import { useAuthStore } from './store/authStore';
import { RolUsuario } from './types/usuario.types';

const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/feedback/:idReclamo" element={<FeedbackPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/reclamos" element={<ReclamosPage />} />
          <Route path="/reclamos/:id" element={<ReclamoDetallePage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="/proyectos" element={<ProyectosPage />} />
          <Route path="/reportes" element={<ReportesPage />} />

          <Route element={<RoleRoute allowedRoles={[RolUsuario.ADMIN]} />}>
            <Route path="/usuarios" element={<UsuariosPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;