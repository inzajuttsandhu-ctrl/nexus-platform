import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('entrepreneur');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
      setLoading(false);
    }
  };

  const handleDemo = async (demoRole) => {
    setLoading(true);
    try {
      const demoEmail = demoRole === 'entrepreneur' ? 'entrepreneur@nexus.com' : 'investor1@nexus.com';
      await login(demoEmail, '123456');
      navigate('/dashboard');
    } catch (err) {
      setError('Demo login failed');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Image */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'url(https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=1920&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        filter: 'brightness(0.4)',
        zIndex: 0
      }} />

      {/* Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(135deg, rgba(10,15,30,0.8), rgba(20,30,60,0.7))',
        zIndex: 1
      }} />

      {/* Logo Top */}
      <div style={{
        position: 'absolute',
        top: '30px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🚀</div>
          <span style={{ fontSize: '24px', fontWeight: '800', background: 'linear-gradient(135deg, #c9a84c, #f0d080)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>NEXUS</span>
        </div>
      </div>

      {/* Login Card */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        background: 'rgba(255,255,255,0.97)',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '440px',
        padding: '40px',
        boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        margin: '20px'
      }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px', textAlign: 'center' }}>
          Sign in to Business Nexus
        </h1>
        <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', margin: '0 0 28px' }}>
          Connect with investors and entrepreneurs
        </p>

        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* Role Toggle */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>I am a</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setRole('entrepreneur')}
              style={{
                flex: 1, padding: '12px', borderRadius: '10px', cursor: 'pointer',
                border: `2px solid ${role === 'entrepreneur' ? '#6366f1' : '#e5e7eb'}`,
                background: role === 'entrepreneur' ? '#eef2ff' : 'white',
                color: role === 'entrepreneur' ? '#4f46e5' : '#6b7280',
                fontWeight: '600', fontSize: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              🏢 Entrepreneur
            </button>
            <button
              type="button"
              onClick={() => setRole('investor')}
              style={{
                flex: 1, padding: '12px', borderRadius: '10px', cursor: 'pointer',
                border: `2px solid ${role === 'investor' ? '#6366f1' : '#e5e7eb'}`,
                background: role === 'investor' ? '#eef2ff' : 'white',
                color: role === 'investor' ? '#4f46e5' : '#6b7280',
                fontWeight: '600', fontSize: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              💰 Investor
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
              Email address
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', color: '#9ca3af' }}>👤</span>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                style={{
                  width: '100%', padding: '12px 12px 12px 44px',
                  border: '2px solid #e5e7eb', borderRadius: '10px',
                  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                  background: '#f9fafb', color: '#111827'
                }}
                onFocus={e => { e.target.style.border = '2px solid #6366f1'; e.target.style.background = '#fff'; }}
                onBlur={e => { e.target.style.border = '2px solid #e5e7eb'; e.target.style.background = '#f9fafb'; }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', color: '#9ca3af' }}>🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%', padding: '12px 44px 12px 44px',
                  border: '2px solid #e5e7eb', borderRadius: '10px',
                  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                  background: '#f9fafb', color: '#111827'
                }}
                onFocus={e => { e.target.style.border = '2px solid #6366f1'; e.target.style.background = '#fff'; }}
                onBlur={e => { e.target.style.border = '2px solid #e5e7eb'; e.target.style.background = '#f9fafb'; }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#9ca3af' }}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Remember + Forgot */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#374151' }}>
              <input type="checkbox" style={{ width: '16px', height: '16px', accentColor: '#6366f1' }} />
              Remember me
            </label>
            <a href="#" style={{ fontSize: '13px', color: '#6366f1', textDecoration: 'none', fontWeight: '600' }}>
              Forgot your password?
            </a>
          </div>

          {/* Sign In Button */}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '13px',
            background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #4f46e5, #6366f1)',
            color: 'white', border: 'none', borderRadius: '10px',
            fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            boxShadow: '0 4px 15px rgba(99,102,241,0.4)'
          }}>
            {loading ? 'Signing in...' : '→ Sign in'}
          </button>
        </form>

        {/* Demo Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button onClick={() => handleDemo('entrepreneur')} style={{
            flex: 1, padding: '10px', background: '#f0fdf4', color: '#16a34a',
            border: '1px solid #86efac', borderRadius: '8px', fontSize: '13px',
            fontWeight: '600', cursor: 'pointer'
          }}>
            Demo Entrepreneur
          </button>
          <button onClick={() => handleDemo('investor')} style={{
            flex: 1, padding: '10px', background: '#eff6ff', color: '#2563eb',
            border: '1px solid #93c5fd', borderRadius: '8px', fontSize: '13px',
            fontWeight: '600', cursor: 'pointer'
          }}>
            Demo Investor
          </button>
        </div>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
          <span style={{ fontSize: '13px', color: '#9ca3af' }}>Or</span>
          <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
        </div>

        {/* Google Button */}
        <button style={{
          width: '100%', padding: '12px',
          background: '#1f2937', color: 'white',
          border: 'none', borderRadius: '10px',
          fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          marginBottom: '20px'
        }}
          onClick={() => alert('Google Sign In — coming soon!')}
        >
          <img src="https://www.google.com/favicon.ico" width="18" height="18" alt="Google" />
          Sign up with Google
        </button>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#6b7280', margin: 0 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#6366f1', fontWeight: '700', textDecoration: 'none' }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;