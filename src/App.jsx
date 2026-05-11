import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/Dashboard';
import ContentManage from './pages/ContentManage';
import EquipmentManage from './pages/EquipmentManage';
import LeadManage from './pages/LeadManage';
import './App.css';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="content" element={<ContentManage />} />
        <Route path="equipment" element={<EquipmentManage />} />
        <Route path="leads" element={<LeadManage />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
}