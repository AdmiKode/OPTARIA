
import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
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
import RequireClinic from './components/RequireClinic';
import Login from './pages/Login';
import RequireAuth from './components/RequireAuth';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/intro"
              element={
                <RequireAuth>
                  <Intro />
                </RequireAuth>
              }
            />
            <Route
              path="/"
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
          </Routes>
          <Toaster />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
