import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { FiCalendar, FiClock, FiUser, FiMapPin, FiFileText, FiArrowLeft, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

function CreateMeeting() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    participant: '',
    startTime: '',
    endTime: '',
    agenda: '',
    location: 'Virtual'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Validation
    if (new Date(formData.startTime) >= new Date(formData.endTime)) {
      setError('End time must be after start time');
      setLoading(false);
      return;
    }
    
    if (new Date(formData.startTime) < new Date()) {
      setError('Start time cannot be in the past');
      setLoading(false);
      return;
    }

    try {
      await API.post('/meetings', formData);
      setSuccess('Meeting scheduled successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create meeting');
      setLoading(false);
    }
  };

  const locations = ['Virtual', 'Google Meet', 'Zoom', 'Microsoft Teams', 'In Person'];

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>

      {/* Background Gradient */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse at 20% 30%, rgba(201,168,76,0.08), transparent 50%)',
        pointerEvents: 'none', zIndex: 0
      }} />

      {/* Header */}
      <div style={{
        background: 'rgba(13,21,38,0.95)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(201,168,76,0.2)', padding: '16px 32px',
        position: 'sticky', top: 0, zIndex: 50
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '42px', height: '42px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
              borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <span style={{ fontSize: '22px' }}>🚀</span>
            </div>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#e2e8f0', margin: 0 }}>Schedule Meeting</h1>
              <p style={{ fontSize: '13px', color: '#4a6080', margin: 0 }}>Connect with investors and entrepreneurs</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'transparent', border: '1px solid #4a6080',
              color: '#4a6080', padding: '8px 20px', borderRadius: '10px',
              cursor: 'pointer', fontWeight: '500', fontSize: '14px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#4a6080'; e.currentTarget.style.color = '#4a6080'; }}
          >
            <FiArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 1 }}>
        
        {/* Success Message */}
        {success && (
          <div className="fade-in-up" style={{
            background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e',
            borderRadius: '12px', padding: '14px 20px', marginBottom: '24px',
            display: 'flex', alignItems: 'center', gap: '12px'
          }}>
            <FiCheckCircle size={20} color="#22c55e" />
            <p style={{ color: '#22c55e', margin: 0, fontWeight: '500' }}>{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="fade-in-up" style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444',
            borderRadius: '12px', padding: '14px 20px', marginBottom: '24px',
            display: 'flex', alignItems: 'center', gap: '12px'
          }}>
            <FiAlertCircle size={20} color="#ef4444" />
            <p style={{ color: '#ef4444', margin: 0, fontWeight: '500' }}>{error}</p>
          </div>
        )}

        {/* Form Card */}
        <div className="fade-in-up" style={{
          background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '24px',
          overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
        }}>
          {/* Form Header */}
          <div style={{
            background: 'linear-gradient(135deg, #111827, #0d1526)',
            padding: '24px 32px', borderBottom: '1px solid #1e3a5f'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{
                width: '48px', height: '48px', background: 'rgba(201,168,76,0.15)',
                borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <span style={{ fontSize: '24px' }}>📅</span>
              </div>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#e2e8f0', margin: 0 }}>
                  Create a New Meeting
                </h2>
                <p style={{ fontSize: '14px', color: '#4a6080', margin: '4px 0 0' }}>
                  Fill in the details to schedule a meeting with investors or entrepreneurs
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
            {/* Title */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                Meeting Title *
              </label>
              <div style={{ position: 'relative' }}>
                <FiFileText style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080', fontSize: '18px' }} />
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Investment Discussion, Startup Pitch, Due Diligence Call"
                  style={{
                    width: '100%', padding: '14px 14px 14px 46px',
                    background: '#111827', border: '1px solid #1e3a5f',
                    borderRadius: '12px', color: '#e2e8f0', fontSize: '15px',
                    outline: 'none', transition: 'all 0.3s'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#c9a84c'; e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = 'none'; }}
                  required
                />
              </div>
            </div>

            {/* Participant */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                Participant Email/ID *
              </label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080', fontSize: '18px' }} />
                <input
                  type="text"
                  name="participant"
                  value={formData.participant}
                  onChange={handleChange}
                  placeholder="Enter email address or user ID"
                  style={{
                    width: '100%', padding: '14px 14px 14px 46px',
                    background: '#111827', border: '1px solid #1e3a5f',
                    borderRadius: '12px', color: '#e2e8f0', fontSize: '15px',
                    outline: 'none', transition: 'all 0.3s'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#c9a84c'; e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = 'none'; }}
                  required
                />
              </div>
              <p style={{ fontSize: '12px', color: '#4a6080', marginTop: '6px' }}>
                Enter the email address of the person you want to meet with
              </p>
            </div>

            {/* Date & Time */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  <FiCalendar style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} size={14} /> Start Time *
                </label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  style={{
                    width: '100%', padding: '12px 14px',
                    background: '#111827', border: '1px solid #1e3a5f',
                    borderRadius: '12px', color: '#e2e8f0', fontSize: '14px',
                    outline: 'none', transition: 'all 0.3s'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#c9a84c'; e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = 'none'; }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  <FiClock style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} size={14} /> End Time *
                </label>
                <input
                  type="datetime-local"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  style={{
                    width: '100%', padding: '12px 14px',
                    background: '#111827', border: '1px solid #1e3a5f',
                    borderRadius: '12px', color: '#e2e8f0', fontSize: '14px',
                    outline: 'none', transition: 'all 0.3s'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#c9a84c'; e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = 'none'; }}
                  required
                />
              </div>
            </div>

            {/* Location */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                <FiMapPin style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} size={14} /> Location / Platform
              </label>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {locations.map(loc => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setFormData({ ...formData, location: loc })}
                    style={{
                      padding: '8px 20px', borderRadius: '30px', cursor: 'pointer',
                      background: formData.location === loc ? 'rgba(201,168,76,0.15)' : 'transparent',
                      border: `1px solid ${formData.location === loc ? '#c9a84c' : '#1e3a5f'}`,
                      color: formData.location === loc ? '#c9a84c' : '#4a6080',
                      fontSize: '14px', fontWeight: '500', transition: 'all 0.2s'
                    }}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            {/* Agenda */}
            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '8px', letterSpacing: '0.5px' }}>
                <FiFileText style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} size={14} /> Agenda (Optional)
              </label>
              <textarea
                name="agenda"
                value={formData.agenda}
                onChange={handleChange}
                rows="4"
                placeholder="What will be discussed? Add talking points, goals, or any specific topics..."
                style={{
                  width: '100%', padding: '14px',
                  background: '#111827', border: '1px solid #1e3a5f',
                  borderRadius: '12px', color: '#e2e8f0', fontSize: '14px',
                  outline: 'none', resize: 'vertical', transition: 'all 0.3s'
                }}
                onFocus={e => { e.target.style.borderColor = '#c9a84c'; e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                style={{
                  flex: 1, padding: '14px', background: 'transparent',
                  border: '1px solid #1e3a5f', borderRadius: '12px',
                  color: '#4a6080', fontSize: '15px', fontWeight: '600',
                  cursor: 'pointer', transition: 'all 0.3s'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e3a5f'; e.currentTarget.style.color = '#4a6080'; }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 1, padding: '14px', background: loading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  border: 'none', borderRadius: '12px', color: '#0a0f1e',
                  fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                }}
              >
                {loading ? (
                  <>
                    <div style={{ width: '20px', height: '20px', border: '2px solid #0a0f1e', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    Scheduling...
                  </>
                ) : (
                  <>
                    📅 Schedule Meeting
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Tips Section */}
        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '13px', color: '#4a6080' }}>
          <p>💡 Tip: Meeting links will be generated after scheduling. Participants will receive notifications.</p>
        </div>
      </div>
    </div>
  );
}

export default CreateMeeting;