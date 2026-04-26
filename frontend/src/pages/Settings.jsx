import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { 
  FiUser, FiBell, FiLock, FiGlobe, FiShield, 
  FiMoon, FiSun, FiSave, FiUserCheck, FiMail, FiPhone,
  FiAlertCircle, FiCheckCircle, FiArrowLeft
} from 'react-icons/fi';

function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Profile Settings
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    company: '',
    location: 'Lahore, Pakistan',
    bio: ''
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    collaborationRequests: true,
    meetingReminders: true,
    marketingEmails: false
  });

  // Security Settings
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorAuth: false
  });

  // Appearance Settings
  const [appearance, setAppearance] = useState({
    theme: 'dark',
    compactView: false,
    fontSize: 'medium'
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await API.get(`/users/${user?.id}`);
      if (res.data.user) {
        setProfile({
          name: res.data.user.name || user?.name,
          email: res.data.user.email || user?.email,
          phone: res.data.user.phone || '',
          company: res.data.user.company || '',
          location: res.data.user.location || 'Lahore, Pakistan',
          bio: res.data.user.bio || ''
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await API.put('/profile', profile);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSecurityUpdate = async (e) => {
    e.preventDefault();
    if (security.newPassword !== security.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (security.newPassword && security.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await API.put('/auth/change-password', {
        currentPassword: security.currentPassword,
        newPassword: security.newPassword
      });
      setSuccess('Password changed successfully!');
      setSecurity({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        twoFactorAuth: security.twoFactorAuth
      });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationUpdate = async () => {
    setLoading(true);
    try {
      await API.put('/settings/notifications', notifications);
      setSuccess('Notification settings saved!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleAppearanceUpdate = async () => {
    setLoading(true);
    try {
      localStorage.setItem('theme', appearance.theme);
      localStorage.setItem('compactView', appearance.compactView);
      setSuccess('Appearance settings saved!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <FiUser size={16} /> },
    { id: 'security', label: 'Security', icon: <FiLock size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <FiBell size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <FiGlobe size={16} /> }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', fontFamily: "'Segoe UI', sans-serif" }}>
      
      {/* Header */}
      <div style={{ background: '#0d1526', borderBottom: '1px solid #1e3a5f', padding: '20px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#e2e8f0', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FiUser size={24} /> Settings
            </h1>
            <p style={{ color: '#4a6080', fontSize: '14px', margin: 0 }}>Manage your account preferences and security</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'transparent', border: '1px solid #4a6080',
              color: '#4a6080', padding: '10px 20px', borderRadius: '10px',
              cursor: 'pointer', fontWeight: '600', fontSize: '14px'
            }}
          >
            <FiArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </div>

      {/* Settings Content */}
      <div style={{ display: 'flex', maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
        
        {/* Sidebar Tabs */}
        <div style={{ width: '260px', marginRight: '32px' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                width: '100%', padding: '14px 16px', marginBottom: '8px',
                background: activeTab === tab.id ? 'rgba(201,168,76,0.1)' : 'transparent',
                border: activeTab === tab.id ? '1px solid #c9a84c' : '1px solid transparent',
                borderRadius: '12px', cursor: 'pointer',
                color: activeTab === tab.id ? '#c9a84c' : '#4a6080',
                fontSize: '14px', fontWeight: '500', transition: 'all 0.2s'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1 }}>
          
          {/* Success/Error Messages */}
          {success && (
            <div style={{
              background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e',
              borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '8px', color: '#22c55e'
            }}>
              <FiCheckCircle size={18} /> {success}
            </div>
          )}
          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444',
              borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444'
            }}>
              <FiAlertCircle size={18} /> {error}
            </div>
          )}

          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <div style={{ background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiUser /> Profile Information
              </h2>
              <form onSubmit={handleProfileUpdate}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#e2e8f0', outline: 'none', fontSize: '14px'
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#e2e8f0', outline: 'none', fontSize: '14px'
                      }}
                      required
                      disabled
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+92 XXX XXXXXXX"
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#e2e8f0', outline: 'none', fontSize: '14px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Company
                    </label>
                    <input
                      type="text"
                      value={profile.company}
                      onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                      placeholder="Your startup or company name"
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#e2e8f0', outline: 'none', fontSize: '14px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Location
                    </label>
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="City, Country"
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#e2e8f0', outline: 'none', fontSize: '14px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                      Role
                    </label>
                    <input
                      type="text"
                      value={user?.role === 'entrepreneur' ? 'Entrepreneur' : 'Investor'}
                      disabled
                      style={{
                        width: '100%', padding: '12px', background: '#111827',
                        border: '1px solid #1e3a5f', borderRadius: '8px',
                        color: '#4a6080', outline: 'none', fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                    Bio
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    rows="4"
                    placeholder="Tell us about yourself, your startup journey, or investment interests..."
                    style={{
                      width: '100%', padding: '12px', background: '#111827',
                      border: '1px solid #1e3a5f', borderRadius: '8px',
                      color: '#e2e8f0', outline: 'none', fontSize: '14px',
                      resize: 'none'
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '12px 24px', background: loading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                    color: '#0a0f1e', border: 'none', borderRadius: '10px',
                    fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  <FiSave size={16} /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div style={{ background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiLock /> Change Password
              </h2>
              <form onSubmit={handleSecurityUpdate}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                    Current Password *
                  </label>
                  <input
                    type="password"
                    value={security.currentPassword}
                    onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    style={{
                      width: '100%', padding: '12px', background: '#111827',
                      border: '1px solid #1e3a5f', borderRadius: '8px',
                      color: '#e2e8f0', outline: 'none', fontSize: '14px'
                    }}
                    required
                  />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                    New Password *
                  </label>
                  <input
                    type="password"
                    value={security.newPassword}
                    onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                    placeholder="Enter new password (min 6 characters)"
                    style={{
                      width: '100%', padding: '12px', background: '#111827',
                      border: '1px solid #1e3a5f', borderRadius: '8px',
                      color: '#e2e8f0', outline: 'none', fontSize: '14px'
                    }}
                    required
                  />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    value={security.confirmPassword}
                    onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                    style={{
                      width: '100%', padding: '12px', background: '#111827',
                      border: '1px solid #1e3a5f', borderRadius: '8px',
                      color: '#e2e8f0', outline: 'none', fontSize: '14px'
                    }}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '12px 24px', background: loading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                    color: '#0a0f1e', border: 'none', borderRadius: '10px',
                    fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  <FiShield size={16} /> {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>

              {/* 2FA Section */}
              <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #1e3a5f' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 4px' }}>Two-Factor Authentication</h3>
                    <p style={{ fontSize: '13px', color: '#4a6080', margin: 0 }}>Add an extra layer of security to your account</p>
                  </div>
                  <button
                    onClick={() => setSecurity({ ...security, twoFactorAuth: !security.twoFactorAuth })}
                    style={{
                      padding: '8px 20px', borderRadius: '20px', cursor: 'pointer',
                      background: security.twoFactorAuth ? 'rgba(34,197,94,0.15)' : 'rgba(201,168,76,0.1)',
                      border: `1px solid ${security.twoFactorAuth ? '#22c55e' : '#c9a84c'}`,
                      color: security.twoFactorAuth ? '#22c55e' : '#c9a84c',
                      fontWeight: '600', fontSize: '13px'
                    }}
                  >
                    {security.twoFactorAuth ? 'Enabled' : 'Enable'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div style={{ background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiBell /> Notification Preferences
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
                {[
                  { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive notifications via email' },
                  { key: 'pushNotifications', label: 'Push Notifications', desc: 'Get real-time alerts in browser' },
                  { key: 'collaborationRequests', label: 'Collaboration Requests', desc: 'Notify me when someone sends a request' },
                  { key: 'meetingReminders', label: 'Meeting Reminders', desc: 'Get reminders before scheduled meetings' },
                  { key: 'marketingEmails', label: 'Marketing Emails', desc: 'Receive updates and offers' }
                ].map(item => (
                  <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #1e3a5f' }}>
                    <div>
                      <p style={{ fontWeight: '600', color: '#e2e8f0', margin: '0 0 2px' }}>{item.label}</p>
                      <p style={{ fontSize: '12px', color: '#4a6080', margin: 0 }}>{item.desc}</p>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px' }}>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key] })}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                        background: notifications[item.key] ? '#c9a84c' : '#1e3a5f',
                        borderRadius: '24px', transition: '0.3s'
                      }}>
                        <span style={{
                          position: 'absolute', content: '""', height: '20px', width: '20px',
                          left: notifications[item.key] ? '26px' : '2px', bottom: '2px',
                          background: 'white', borderRadius: '50%', transition: '0.3s'
                        }} />
                      </span>
                    </label>
                  </div>
                ))}
              </div>
              <button
                onClick={handleNotificationUpdate}
                disabled={loading}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '12px 24px', background: loading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  color: '#0a0f1e', border: 'none', borderRadius: '10px',
                  fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                <FiSave size={16} /> {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div style={{ background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiGlobe /> Appearance
              </h2>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px' }}>
                  Theme
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {[
                    { value: 'dark', label: 'Dark', icon: <FiMoon size={16} /> },
                    { value: 'light', label: 'Light', icon: <FiSun size={16} /> }
                  ].map(theme => (
                    <button
                      key={theme.value}
                      type="button"
                      onClick={() => setAppearance({ ...appearance, theme: theme.value })}
                      style={{
                        flex: 1, padding: '12px', borderRadius: '10px', cursor: 'pointer',
                        background: appearance.theme === theme.value ? 'rgba(201,168,76,0.15)' : '#111827',
                        border: appearance.theme === theme.value ? '1px solid #c9a84c' : '1px solid #1e3a5f',
                        color: appearance.theme === theme.value ? '#c9a84c' : '#4a6080',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        fontWeight: '600'
                      }}
                    >
                      {theme.icon} {theme.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px' }}>
                  Font Size
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {['small', 'medium', 'large'].map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setAppearance({ ...appearance, fontSize: size })}
                      style={{
                        flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer',
                        background: appearance.fontSize === size ? 'rgba(201,168,76,0.15)' : '#111827',
                        border: appearance.fontSize === size ? '1px solid #c9a84c' : '1px solid #1e3a5f',
                        color: appearance.fontSize === size ? '#c9a84c' : '#4a6080',
                        fontWeight: '600', textTransform: 'capitalize'
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: '600', color: '#e2e8f0', margin: '0 0 2px' }}>Compact Mode</p>
                    <p style={{ fontSize: '12px', color: '#4a6080', margin: 0 }}>Reduce spacing between elements</p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px' }}>
                    <input
                      type="checkbox"
                      checked={appearance.compactView}
                      onChange={() => setAppearance({ ...appearance, compactView: !appearance.compactView })}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                      background: appearance.compactView ? '#c9a84c' : '#1e3a5f',
                      borderRadius: '24px', transition: '0.3s'
                    }}>
                      <span style={{
                        position: 'absolute', height: '20px', width: '20px',
                        left: appearance.compactView ? '26px' : '2px', bottom: '2px',
                        background: 'white', borderRadius: '50%', transition: '0.3s'
                      }} />
                    </span>
                  </label>
                </div>
              </div>
              <button
                onClick={handleAppearanceUpdate}
                disabled={loading}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '12px 24px', background: loading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  color: '#0a0f1e', border: 'none', borderRadius: '10px',
                  fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                <FiSave size={16} /> {loading ? 'Saving...' : 'Save Appearance'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;