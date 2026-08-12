import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage    from './components/auth/LoginPage';
import PatientApp   from './components/patient/PatientApp';
import DoctorApp    from './components/doctor/DoctorApp';
import AdminApp     from './components/admin/AdminApp';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center" style={{height:'100vh'}}><div className="spinner"></div></div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <LoginPage />} />
      <Route path="/patient/*" element={<ProtectedRoute roles={['patient']}><PatientApp /></ProtectedRoute>} />
      <Route path="/doctor/*"  element={<ProtectedRoute roles={['doctor']}><DoctorApp /></ProtectedRoute>} />
      <Route path="/admin/*"   element={<ProtectedRoute roles={['admin']}><AdminApp /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
    </Routes>
  );
}
