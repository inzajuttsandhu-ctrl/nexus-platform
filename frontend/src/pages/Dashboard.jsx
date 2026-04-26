import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import VideoCall from '../components/VideoCall';
import PaymentButton from '../components/PaymentButton';
import {
  FiHome, FiUsers, FiMessageSquare, FiBell, FiFileText, FiEdit,
  FiLogOut, FiPlusCircle, FiCheck, FiX, FiVideo,
  FiTrendingUp, FiAward, FiGlobe, FiClock,
  FiCalendar, FiSettings, FiHelpCircle, FiCreditCard,
  FiUserCheck, FiEye, FiZap
} from 'react-icons/fi';

const C = {
  bg: '#050b18',
  sidebar: '#080f20',
  card: '#0c1528',
  cardHover: '#101d35',
  border: '#0e2040',
  borderGlow: '#00e5ff30',
  cyan: '#00e5ff',
  cyanDim: '#00e5ff20',
  cyanBorder: '#00e5ff40',
  purple: '#7c3aed',
  purpleDim: '#7c3aed20',
  green: '#00ffa3',
  greenDim: '#00ffa320',
  pink: '#ff6b9d',
  pinkDim: '#ff6b9d20',
  amber: '#fbbf24',
  amberDim: '#fbbf2420',
  text: '#ffffff',  // Changed to white
  textMuted: '#a0c4e8',  // Lighter muted text
  textSub: '#6080a0',  // Lighter sub text
};

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collaborations, setCollaborations] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState('/dashboard');

  const hardcodedUsers = [
    { _id: '69e4d2607aedd6eaeb27cd8b', name: 'hasab', email: 'enterparuter@gmail.com', role: 'entrepreneur' },
    { _id: '69e4d2947aedd6eaeb27cd9b', name: 'fahim', email: 'investorrr@test.com', role: 'investor' },
    { _id: '69dba156e49852005b5ee19d', name: 'fatima', email: 'entrepreneurtest@nexus.com', role: 'entrepreneur' },
    { _id: '69d9e91db4877d5d604af777', name: 'ChromeTest', email: 'chrometest@nexus.com', role: 'entrepreneur' },
    { _id: '69d9dfe707a217b97bf08c4f', name: 'eman', email: 'eman@gmail.com', role: 'entrepreneur' },
    { _id: '69d8b22e424b2d9f38eb4724', name: 'Test Entrepreneur', email: 'entrepreneur@nexus.com', role: 'entrepreneur' },
    { _id: '69d8bd7dc3f54f429f2eb9f4', name: 'Investor One', email: 'investor1@nexus.com', role: 'investor' },
  ];

  const fetchData = async () => {
    if (!user) return;
    try {
      const [collabRes, meetingRes] = await Promise.all([
        API.get('/collaboration/requests'),
        API.get('/meetings/upcoming'),
      ]);
      setCollaborations(collabRes.data.data || []);
      setMeetings(meetingRes.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [user]);
  useEffect(() => {
    if (user?.role === 'entrepreneur') {
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const acceptRequest = async (id) => {
    try { await API.put(`/collaboration/${id}/accept`); fetchData(); }
    catch { alert('Failed'); }
  };
  const rejectRequest = async (id) => {
    try { await API.put(`/collaboration/${id}/reject`); fetchData(); }
    catch { alert('Failed'); }
  };
  const sendRequest = async () => {
    if (!selectedUser) { alert('Please select a user'); return; }
    try {
      await API.post('/collaboration', { to: selectedUser, message: requestMessage || 'I would like to connect!' });
      alert('Request sent!');
      setShowRequestModal(false);
      setSelectedUser('');
      setRequestMessage('');
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '52px', height: '52px', border: `3px solid ${C.border}`, borderTop: `3px solid ${C.cyan}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px', boxShadow: `0 0 20px ${C.cyan}40` }}></div>
          <p style={{ color: C.cyan, fontWeight: '600', letterSpacing: '2px', fontSize: '13px', textTransform: 'uppercase' }}>Loading...</p>
        </div>
      </div>
    );
  }

  const stats = [
    { icon: <FiBell />, label: 'Pending Requests', value: collaborations.length, color: C.purple, dim: C.purpleDim },
    { icon: <FiUsers />, label: 'Total Connections', value: 0, color: C.green, dim: C.greenDim },
    { icon: <FiCalendar />, label: 'Upcoming Meetings', value: meetings.length, color: C.cyan, dim: C.cyanDim },
    { icon: <FiTrendingUp />, label: 'Recommended', value: 3, color: C.pink, dim: C.pinkDim },
  ];

  const achievements = [
    { icon: '📈', label: 'Total Investments', value: '$2.5M', change: '+23%', color: C.green },
    { icon: '🏆', label: 'Success Rate', value: '98%', change: '+5%', color: C.cyan },
    { icon: '🌍', label: 'Global Reach', value: '15+', change: 'Countries', color: C.purple },
    { icon: '⚡', label: 'Active Hours', value: '2.5k', change: '+12%', color: C.amber },
  ];

  const availableUsers = hardcodedUsers.filter(u => u._id !== user?.id);

  const sideNavItems = [
    { icon: <FiHome size={17} />, label: 'Dashboard', path: '/dashboard' },
    { icon: <FiUsers size={17} />, label: user?.role === 'entrepreneur' ? 'Find Investors' : 'Find Startups', path: '/find-investors' },
    { icon: <FiMessageSquare size={17} />, label: 'Messages', path: '/messages' },
    { icon: <FiBell size={17} />, label: 'Notifications', path: '/notifications', badge: collaborations.length },
    { icon: <FiFileText size={17} />, label: 'Documents', path: '/documents' },
    { icon: <FiEdit size={17} />, label: 'Posts', path: '/posts' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'Segoe UI', sans-serif", display: 'flex', color: C.text }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes glow { 0%,100%{box-shadow:0 0 10px #00e5ff20} 50%{box-shadow:0 0 25px #00e5ff50} }
        * { box-sizing: border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
      `}</style>

      {/* ===== SIDEBAR ===== */}
      <div style={{
        width: '255px', minHeight: '100vh', background: C.sidebar,
        borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, zIndex: 40,
      }}>
        {/* Logo */}
        <div style={{ padding: '22px 20px', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', boxShadow: `0 0 20px ${C.cyan}40`
            }}>🚀</div>
            <div>
              <span style={{ fontSize: '19px', fontWeight: '800', color: C.cyan, letterSpacing: '1px' }}>NEXUS</span>
              <div style={{ fontSize: '10px', color: C.textMuted, letterSpacing: '2px', textTransform: 'uppercase' }}>Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '16px 10px', flex: 1 }}>
          {sideNavItems.map((item, idx) => {
            const isActive = activeNav === item.path;
            return (
              <div key={idx} onClick={() => { setActiveNav(item.path); navigate(item.path); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '11px',
                  padding: '11px 14px', borderRadius: '10px', cursor: 'pointer',
                  color: isActive ? C.cyan : C.textMuted,
                  background: isActive ? C.cyanDim : 'transparent',
                  border: isActive ? `1px solid ${C.cyanBorder}` : '1px solid transparent',
                  marginBottom: '4px', fontSize: '13.5px', fontWeight: isActive ? '600' : '400',
                  transition: 'all 0.2s', position: 'relative',
                  boxShadow: isActive ? `0 0 15px ${C.cyan}15` : 'none'
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = '#0e2040'; e.currentTarget.style.color = C.text; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textMuted; } }}
              >
                {item.icon}
                {item.label}
                {item.badge > 0 && (
                  <span style={{
                    position: 'absolute', right: '10px',
                    background: '#ef4444', color: '#ffffff',
                    borderRadius: '50%', width: '17px', height: '17px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '9px', fontWeight: '700', animation: 'pulse 2s infinite'
                  }}>{item.badge}</span>
                )}
              </div>
            );
          })}

          {/* Settings */}
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: `1px solid ${C.border}` }}>
            <p style={{ fontSize: '10px', color: C.textSub, fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', padding: '0 14px', marginBottom: '8px' }}>Settings</p>
            {[
              { icon: <FiSettings size={16} />, label: 'Settings' },
              { icon: <FiHelpCircle size={16} />, label: 'Help & Support' },
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '11px', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer', color: C.textMuted, fontSize: '13.5px', marginBottom: '3px' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#0e2040'; e.currentTarget.style.color = C.text; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textMuted; }}
              >
                {item.icon} {item.label}
              </div>
            ))}
            <div style={{ padding: '12px 14px', marginTop: '8px' }}>
              <p style={{ fontSize: '11px', color: C.textSub, margin: '0 0 3px' }}>Need assistance?</p>
              <p style={{ fontSize: '12px', color: C.textMuted, margin: '0 0 2px', fontWeight: '600' }}>Contact Support</p>
              <p style={{ fontSize: '11px', color: C.cyan, margin: 0 }}>support@nexus.com</p>
            </div>
          </div>
        </nav>

        {/* User */}
        <div style={{ padding: '14px 18px', borderTop: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', flexShrink: 0,
            background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`,
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#000', fontWeight: '800', fontSize: '14px',
            boxShadow: `0 0 12px ${C.cyan}40`
          }}>{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{ fontWeight: '600', color: C.text, fontSize: '13px', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <p style={{ fontSize: '11px', color: C.cyan, margin: 0, textTransform: 'capitalize' }}>{user?.role}</p>
          </div>
          <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textMuted, padding: '4px' }}
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = C.textMuted}
          ><FiLogOut size={15} /></button>
        </div>
      </div>

      {/* ===== MAIN ===== */}
      <div style={{ marginLeft: '255px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* Top Bar */}
        <div style={{
          background: C.sidebar, borderBottom: `1px solid ${C.border}`,
          padding: '12px 28px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', position: 'sticky', top: 0, zIndex: 30,
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {['Dashboard', 'Posts', 'Messages', 'Notifications', 'Documents'].map((item) => (
              <button key={item} onClick={() => navigate(`/${item.toLowerCase()}`)} style={{
                padding: '7px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                background: item === 'Dashboard' ? C.cyanDim : 'transparent',
                color: item === 'Dashboard' ? C.cyan : C.textMuted,
                fontSize: '13px', fontWeight: item === 'Dashboard' ? '600' : '400',
                transition: 'all 0.2s'
              }}>{item}</button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {user?.role === 'investor' && (
              <>
                <button onClick={() => navigate('/create-meeting')} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`,
                  color: '#000', border: 'none', padding: '8px 16px',
                  borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '13px',
                  boxShadow: `0 0 15px ${C.cyan}30`
                }}><FiCalendar size={13} /> Create Meeting</button>
                <button onClick={() => setShowRequestModal(true)} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'transparent', color: C.cyan,
                  border: `1px solid ${C.cyanBorder}`, padding: '7px 14px',
                  borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '13px'
                }}><FiPlusCircle size={13} /> Send Request</button>
              </>
            )}
            {user?.role === 'entrepreneur' && (
              <button onClick={() => navigate('/find-investors')} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: `linear-gradient(135deg, ${C.purple}, #9f67fa)`,
                color: '#ffffff', border: 'none', padding: '8px 16px',
                borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '13px',
                boxShadow: `0 0 15px ${C.purple}30`
              }}><FiUsers size={13} /> Find Investors</button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '12px', borderLeft: `1px solid ${C.border}` }}>
              <div style={{
                width: '32px', height: '32px', background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`,
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#000', fontWeight: '800', fontSize: '13px', boxShadow: `0 0 12px ${C.cyan}40`
              }}>{user?.name?.[0]?.toUpperCase()}</div>
              <div>
                <p style={{ color: C.text, fontSize: '13px', fontWeight: '600', margin: 0 }}>{user?.name}</p>
                <p style={{ color: C.textMuted, fontSize: '10px', margin: 0, textTransform: 'capitalize' }}>{user?.role} • FREE</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '28px 32px', flex: 1 }}>

          {/* Welcome Banner */}
          <div style={{
            background: `linear-gradient(135deg, #050f25, #08192e)`,
            border: `1px solid ${C.cyanBorder}`,
            borderRadius: '18px', padding: '30px 36px', marginBottom: '24px',
            position: 'relative', overflow: 'hidden',
            boxShadow: `0 0 40px ${C.cyan}10, inset 0 0 40px ${C.cyan}05`
          }}>
            {/* Glow circles */}
            <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '200px', height: '200px', background: `${C.cyan}08`, borderRadius: '50%', filter: 'blur(40px)' }} />
            <div style={{ position: 'absolute', bottom: '-40px', left: '30%', width: '150px', height: '150px', background: `${C.purple}08`, borderRadius: '50%', filter: 'blur(30px)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ width: '6px', height: '6px', background: C.cyan, borderRadius: '50%', animation: 'pulse 2s infinite', boxShadow: `0 0 8px ${C.cyan}` }} />
                  <span style={{ color: C.cyan, fontSize: '11px', fontWeight: '700', letterSpacing: '3px', textTransform: 'uppercase' }}>Live Dashboard</span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: '800', margin: '0 0 8px', color: C.text, lineHeight: 1.2 }}>
                  Welcome back, <span style={{ color: C.cyan }}>{user?.name}</span> 👋
                </h1>
                <p style={{ color: C.textMuted, margin: 0, fontSize: '14px' }}>
                  {user?.role === 'entrepreneur' ? "Here's what's happening with your startup today" : "Here's your investment portfolio overview"}
                </p>
              </div>
              {user?.role === 'entrepreneur' && (
                <button onClick={() => navigate('/find-investors')} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`,
                  color: '#000', border: 'none', padding: '13px 24px',
                  borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '14px',
                  boxShadow: `0 0 25px ${C.cyan}40`, whiteSpace: 'nowrap'
                }}><FiPlusCircle size={16} /> Find Investors</button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {stats.map((stat, idx) => (
              <div key={idx} style={{
                background: C.card, border: `1px solid ${C.border}`,
                borderRadius: '14px', padding: '20px 22px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'all 0.3s', cursor: 'default'
              }}
                onMouseEnter={e => { e.currentTarget.style.border = `1px solid ${stat.color}40`; e.currentTarget.style.boxShadow = `0 0 20px ${stat.color}15`; }}
                onMouseLeave={e => { e.currentTarget.style.border = `1px solid ${C.border}`; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div>
                  <p style={{ color: C.textMuted, fontSize: '11px', margin: '0 0 8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</p>
                  <p style={{ fontSize: '36px', fontWeight: '800', color: stat.color, margin: 0, textShadow: `0 0 20px ${stat.color}60` }}>{stat.value}</p>
                </div>
                <div style={{ width: '48px', height: '48px', background: stat.dim, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color, fontSize: '22px', border: `1px solid ${stat.color}30` }}>
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>

          {/* Achievements */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '22px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: C.text, margin: '0 0 18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ background: C.cyanDim, padding: '6px 8px', borderRadius: '8px', border: `1px solid ${C.cyanBorder}` }}>🏆</span>
              Key Achievements
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
              {achievements.map((item, idx) => (
                <div key={idx} style={{
                  textAlign: 'center', padding: '18px', borderRadius: '12px',
                  background: '#080f20', border: `1px solid ${C.border}`,
                  transition: 'all 0.3s'
                }}
                  onMouseEnter={e => { e.currentTarget.style.border = `1px solid ${item.color}40`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.border = `1px solid ${C.border}`; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <div style={{ fontSize: '26px', marginBottom: '8px' }}>{item.icon}</div>
                  <p style={{ fontSize: '24px', fontWeight: '800', color: item.color, margin: '0 0 4px', textShadow: `0 0 15px ${item.color}50` }}>{item.value}</p>
                  <p style={{ fontSize: '11px', color: C.textMuted, margin: '0 0 4px' }}>{item.label}</p>
                  <p style={{ fontSize: '11px', color: item.color, margin: 0, fontWeight: '600' }}>{item.change}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Two Columns */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '20px' }}>

            {/* Collaboration Requests */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h2 style={{ fontSize: '15px', fontWeight: '700', color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ background: C.purpleDim, padding: '5px 7px', borderRadius: '7px', border: `1px solid ${C.purple}40`, color: C.purple, display: 'inline-flex' }}><FiMessageSquare size={14} /></span>
                  Collaboration Requests
                </h2>
                <span style={{ background: C.purpleDim, color: C.purple, padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', border: `1px solid ${C.purple}30` }}>
                  {collaborations.length} pending
                </span>
              </div>
              {collaborations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 0', color: C.textMuted }}>
                  <div style={{ fontSize: '44px', marginBottom: '10px' }}>🤝</div>
                  <p style={{ margin: '0 0 4px', fontSize: '14px' }}>No pending requests</p>
                  <p style={{ fontSize: '12px', margin: 0, color: C.textSub }}>When investors reach out, they'll appear here</p>
                </div>
              ) : (
                collaborations.map((req) => (
                  <div key={req._id} style={{ background: '#080f20', border: `1px solid ${C.border}`, borderRadius: '10px', padding: '14px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontWeight: '600', color: C.text, margin: '0 0 2px', fontSize: '13px' }}>{req.from?.name}</p>
                      <p style={{ fontSize: '11px', color: C.textMuted, margin: 0 }}>{req.message}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <button onClick={() => acceptRequest(req._id)} style={{ background: '#065f46', color: '#ffffff', border: 'none', padding: '6px 12px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FiCheck size={11} /> Accept
                      </button>
                      <button onClick={() => rejectRequest(req._id)} style={{ background: '#7f1d1d', color: '#ffffff', border: 'none', padding: '6px 12px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FiX size={11} /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Upcoming Meetings */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h2 style={{ fontSize: '15px', fontWeight: '700', color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ background: C.cyanDim, padding: '5px 7px', borderRadius: '7px', border: `1px solid ${C.cyanBorder}`, color: C.cyan, display: 'inline-flex' }}><FiCalendar size={14} /></span>
                  Upcoming Meetings
                </h2>
                {user?.role === 'investor' && (
                  <button onClick={() => navigate('/create-meeting')} style={{ background: 'none', border: 'none', color: C.cyan, cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>+ Schedule</button>
                )}
              </div>
              {meetings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 0', color: C.textMuted }}>
                  <div style={{ fontSize: '44px', marginBottom: '10px' }}>📅</div>
                  <p style={{ margin: '0 0 8px', fontSize: '14px' }}>No upcoming meetings</p>
                  {user?.role === 'investor' && (
                    <button onClick={() => navigate('/create-meeting')} style={{ background: 'none', border: 'none', color: C.cyan, cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Schedule one →</button>
                  )}
                </div>
              ) : (
                meetings.map((meeting) => (
                  <div key={meeting._id} style={{ background: '#080f20', border: `1px solid ${C.border}`, borderRadius: '10px', padding: '14px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontWeight: '600', color: C.text, margin: '0 0 2px', fontSize: '13px' }}>{meeting.title}</p>
                      <p style={{ fontSize: '11px', color: C.textMuted, margin: '0 0 6px' }}>{new Date(meeting.startTime).toLocaleString()}</p>
                      <span style={{ background: C.cyanDim, color: C.cyan, padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: '600', border: `1px solid ${C.cyanBorder}` }}>
                        {meeting.status}
                      </span>
                    </div>
                    <button onClick={() => { setSelectedMeeting(meeting); setShowVideoCall(true); }} style={{
                      background: `linear-gradient(135deg, ${C.purple}, #9f67fa)`,
                      color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '8px',
                      fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600',
                      boxShadow: `0 0 12px ${C.purple}40`
                    }}>
                      <FiVideo size={11} /> Join
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Payment */}
          <div style={{
            background: `linear-gradient(135deg, #050f20, #081828)`,
            border: `1px solid ${C.cyanBorder}`,
            borderRadius: '16px', padding: '22px',
            boxShadow: `0 0 30px ${C.cyan}08`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiCreditCard size={16} /> Make a Payment
              </h2>
              <div style={{ background: C.cyanDim, border: `1px solid ${C.cyanBorder}`, borderRadius: '8px', padding: '8px 14px' }}>
                <p style={{ fontSize: '12px', fontFamily: 'monospace', color: C.text, margin: 0 }}>
                  Test: 4242 4242 4242 4242 | Any expiry | Any CVC
                </p>
              </div>
            </div>
            <PaymentButton amount={100} onSuccess={() => alert('✅ Payment completed!')} />
          </div>

        </div>
      </div>

      {/* Modal */}
      {showRequestModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px', backdropFilter: 'blur(4px)' }}>
          <div style={{
            background: C.card, border: `1px solid ${C.cyanBorder}`,
            borderRadius: '20px', width: '100%', maxWidth: '460px', padding: '28px',
            boxShadow: `0 0 40px ${C.cyan}20`
          }}>
            <h2 style={{ fontSize: '19px', fontWeight: '700', color: C.text, margin: '0 0 6px' }}>Send Collaboration Request</h2>
            <p style={{ fontSize: '13px', color: C.textMuted, margin: '0 0 20px' }}>Connect with entrepreneurs and startups</p>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: C.text, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>Select User</label>
              <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} style={{ width: '100%', padding: '10px 14px', background: '#080f20', border: `1px solid ${C.border}`, borderRadius: '8px', color: C.text, outline: 'none', fontSize: '14px' }}>
                <option value="">Select a user...</option>
                {availableUsers.map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.email}) - {u.role}</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: C.text, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>Message</label>
              <textarea value={requestMessage} onChange={(e) => setRequestMessage(e.target.value)} rows="3" placeholder="I'm interested in your startup!" style={{ width: '100%', padding: '10px 14px', background: '#080f20', border: `1px solid ${C.border}`, borderRadius: '8px', color: C.text, outline: 'none', fontSize: '14px', resize: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowRequestModal(false)} style={{ flex: 1, padding: '11px', background: 'transparent', border: `1px solid ${C.border}`, color: C.text, borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Cancel</button>
              <button onClick={sendRequest} style={{ flex: 1, padding: '11px', background: `linear-gradient(135deg, ${C.cyan}, #0099bb)`, color: '#000', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px', boxShadow: `0 0 20px ${C.cyan}40` }}>Send Request</button>
            </div>
          </div>
        </div>
      )}

      {showVideoCall && selectedMeeting && (
        <VideoCall roomId={selectedMeeting._id} userId={user?.id} onClose={() => setShowVideoCall(false)} />
      )}
    </div>
  );
}

export default Dashboard;