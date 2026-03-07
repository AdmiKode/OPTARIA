
import React from 'react';
import { Route, Routes, BrowserRouter as Router, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from './components/ui/toaster';
import DashboardLayout from './components/DashboardLayout';
import HomePage from './pages/HomePage';
import NuevaConsultaForm from './pages/NuevaConsultaForm';
import ExpedientePatient from './pages/ExpedientePatient';
import Patients from './pages/Patients';
import Schedule from './pages/Schedule';
import Orders from './pages/Orders';
import Catalogo from './pages/Catalogo';
import Reportes from './pages/Reportes';
import Configuracion from './pages/Configuracion';
import VirtualTryOn from './pages/VirtualTryOn';
import Intro from './pages/Intro';
import SplashScreen from './pages/SplashScreen';
import Onboarding from './pages/Onboarding';
import RequireClinic from './components/RequireClinic';
import Login from './pages/Login';
import RequireAuth from './components/RequireAuth';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

/**
 * RootRedirect: decide el primer destino al abrir la app.
 * - Si el usuario ya vio el onboarding (flag en localStorage) → /login
 * - Si no → /splash  (video intro → onboarding)
 */
const RootRedirect = () => {
  const seen = localStorage.getItem('optaria_onboarding_done');
  const clinicId = (() => { try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; } })();
  const user = (() => { try { return localStorage.getItem('optaria_access_token') || ''; } catch { return ''; } })();

  if (!seen) return <Navigate to="/splash" replace />;
  if (seen && user && clinicId) return <Navigate to="/app" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            {/* ── Entrada ── */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/splash" element={<SplashScreen />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/login" element={<Login />} />

            {/* ── Post-login: selección / creación de clínica ── */}
            <Route
              path="/intro"
              element={
                <RequireAuth>
                  <Intro />
                </RequireAuth>
              }
            />

            {/* ── App principal ── */}
            <Route
              path="/app"
              element={
                <RequireAuth>
                  <RequireClinic>
                    <DashboardLayout />
                  </RequireClinic>
                </RequireAuth>
              }
            >
              <Route index element={<HomePage />} />
              <Route path="dashboard" element={<HomePage />} />
              <Route path="nueva-consulta" element={<NuevaConsultaForm />} />
              <Route path="expediente/:id" element={<ExpedientePatient />} />
              <Route path="pacientes" element={<Patients />} />
              <Route path="ordenes" element={<Orders />} />
              <Route path="citas" element={<Schedule />} />
              <Route path="documentos" element={<Catalogo />} />
              <Route path="prueba-virtual" element={<VirtualTryOn />} />
              <Route path="reportes" element={<Reportes />} />
              <Route path="configuracion" element={<Configuracion />} />
            </Route>

            {/* Fallback: cualquier ruta no reconocida → RootRedirect */}
            <Route path="*" element={<RootRedirect />} />
          </Routes>
          <Toaster />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
