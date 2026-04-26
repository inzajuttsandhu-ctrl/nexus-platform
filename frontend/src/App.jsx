import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import CreateMeeting from './pages/CreateMeeting';
import FindInvestors from './pages/FindInvestors';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import Documents from './pages/Documents';
import Posts from './pages/Posts';
import Settings from './pages/Settings';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c', fontWeight: '600' }}>Loading Nexus...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/create-meeting" element={user ? <CreateMeeting /> : <Navigate to="/login" />} />
      <Route path="/find-investors" element={user ? <FindInvestors /> : <Navigate to="/login" />} />
      <Route path="/messages" element={user ? <Messages /> : <Navigate to="/login" />} />
      <Route path="/notifications" element={user ? <Notifications /> : <Navigate to="/login" />} />
      <Route path="/documents" element={user ? <Documents /> : <Navigate to="/login" />} />
      <Route path="/posts" element={user ? <Posts /> : <Navigate to="/login" />} />
      <Route path="/settings" element={user ? <Settings /> : <Navigate to="/login" />} />
      <Route path="/admin" element={user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/dashboard" />} />

      {/* Default */}
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;