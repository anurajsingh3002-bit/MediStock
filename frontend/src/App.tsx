import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import MedicinesPage from './pages/MedicinesPage';
import SalesPage from './pages/SalesPage';
import ReportsPage from './pages/ReportsPage';
import AdvisoryPage from './pages/AdvisoryPage';

const Protected = () =>
  sessionStorage.getItem('medistock-user') &&
  sessionStorage.getItem('medistock-token') ? (
    <AppLayout />
  ) : (
    <Navigate to="/login" replace />
  );

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<Protected />}>
        <Route index element={<DashboardPage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="sales" element={<SalesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="advisory" element={<AdvisoryPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
