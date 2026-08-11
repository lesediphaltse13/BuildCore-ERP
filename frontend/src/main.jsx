import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import { DataProvider } from './context/DataContext.jsx';
import AppLayout from './components/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import SiteProgress from './pages/SiteProgress.jsx';
import Workforce from './pages/Workforce.jsx';
import Equipment from './pages/Equipment.jsx';
import Materials from './pages/Materials.jsx';
import Safety from './pages/Safety.jsx';
import Finance from './pages/Finance.jsx';
import Documents from './pages/Documents.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';

function protectedPage(page, element) {
  return <ProtectedRoute page={page}>{element}</ProtectedRoute>;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={protectedPage('dashboard', <Dashboard />)} />
            <Route path="projects" element={protectedPage('projects', <Projects />)} />
            <Route path="progress" element={protectedPage('progress', <SiteProgress />)} />
            <Route path="workforce" element={protectedPage('workforce', <Workforce />)} />
            <Route path="equipment" element={protectedPage('equipment', <Equipment />)} />
            <Route path="materials" element={protectedPage('materials', <Materials />)} />
            <Route path="safety" element={protectedPage('safety', <Safety />)} />
            <Route path="finance" element={protectedPage('finance', <Finance />)} />
            <Route path="documents" element={protectedPage('documents', <Documents />)} />
            <Route path="reports" element={protectedPage('reports', <Reports />)} />
            <Route path="settings" element={protectedPage('settings', <Settings />)} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </DataProvider>
  </React.StrictMode>
);
