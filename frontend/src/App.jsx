import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import FamilyTreePage from './pages/FamilyTreePage';
import GeneticAnalysis from './pages/GeneticAnalysis';
import Assistant from './pages/Assistant';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { authAPI } from './services/api';

function ProtectedLayout({ doctor, setDoctor }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const token = localStorage.getItem('genebridge_token');

  useEffect(() => {
    if (token && !doctor) {
      authAPI
        .me()
        .then((res) => {
          setDoctor(res.data);
          localStorage.setItem('genebridge_doctor', JSON.stringify(res.data));
        })
        .catch(() => {});
    }
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} doctor={doctor} />
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [doctor, setDoctor] = useState(() => {
    try {
      const saved = localStorage.getItem('genebridge_doctor');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedLayout doctor={doctor} setDoctor={setDoctor} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/:id" element={<PatientDetails />} />
          <Route path="/family-tree" element={<FamilyTreePage />} />
          <Route path="/genetic-analysis" element={<GeneticAnalysis />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings onDoctorUpdated={setDoctor} />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
