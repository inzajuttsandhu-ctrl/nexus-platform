import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { FiBell, FiCheck, FiX, FiCalendar, FiUserPlus, FiClock, FiTrash2 } from 'react-icons/fi';

function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      // Fetch collaboration requests
      const collabRes = await API.get('/collaboration/requests');
      const requests = collabRes.data.data || [];
      
      // Fetch meetings
      const meetingRes = await API.get('/meetings/upcoming');
      const meetings = meetingRes.data.data || [];
      
      // Convert to notification format
      const collabNotifications = requests.map(req => ({
        id: req._id,
        type: 'collaboration',
        title: 'New Collaboration Request',
        message: `${req.from?.name} wants to connect with you`,
        from: req.from?.name,
        fromId: req.from?._id,
        timestamp: req.createdAt,
        read: req.viewed || false,
        status: req.status,
        data: req
      }));
      
      const meetingNotifications = meetings.map(meeting => ({
        id: meeting._id,
        type: 'meeting',
        title: 'Upcoming Meeting',
        message: `Meeting scheduled: ${meeting.title} with ${meeting.organizer?.name || meeting.participant?.name}`,
        timestamp: meeting.startTime,
        read: false,
        status: meeting.status,
        data: meeting
      }));
      
      // Combine and sort by timestamp (newest first)
      const all = [...collabNotifications, ...meetingNotifications];
      all.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setNotifications(all);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    
    // Optional: Call API to mark as read on backend
    if (id.startsWith('collab')) {
      try {
        await API.put(`/collaboration/${id}/view`);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const handleAcceptRequest = async (reqId) => {
    try {
      await API.put(`/collaboration/${reqId}/accept`);
      // Remove from notifications
      setNotifications(prev => prev.filter(n => n.id !== reqId));
      alert('Request accepted!');
    } catch (err) {
      alert('Failed to accept');
    }
  };

  const handleRejectRequest = async (reqId) => {
    try {
      await API.put(`/collaboration/${reqId}/reject`);
      setNotifications(prev => prev.filter(n => n.id !== reqId));
      alert('Request rejected');
    } catch (err) {
      alert('Failed to reject');
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.read;
    if (filter === 'read') return notif.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type) => {
    switch(type) {
      case 'collaboration': return <FiUserPlus size={18} style={{ color: '#818cf8' }} />;
      case 'meeting': return <FiCalendar size={18} style={{ color: '#fbbf24' }} />;
      default: return <FiBell size={18} style={{ color: '#c9a84c' }} />;
    }
  };

  const getTimeAgo = (timestamp) => {
    const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c' }}>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', fontFamily: "'Segoe UI', sans-serif" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      
      {/* Header */}
      <div style={{ background: '#0d1526', borderBottom: '1px solid #1e3a5f', padding: '20px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#e2e8f0', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FiBell size={24} /> Notifications
              {unreadCount > 0 && (
                <span style={{ background: '#ef4444', color: 'white', padding: '2px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p style={{ color: '#4a6080', fontSize: '14px', margin: 0 }}>Stay updated with your latest activities</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} style={{ background: 'transparent', border: '1px solid #c9a84c', color: '#c9a84c', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                Mark all as read
              </button>
            )}
            <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: '1px solid #4a6080', color: '#4a6080', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
              ← Back
            </button>
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          {[
            { value: 'all', label: 'All' },
            { value: 'unread', label: 'Unread' },
            { value: 'read', label: 'Read' }
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              style={{
                padding: '6px 16px', borderRadius: '20px', cursor: 'pointer',
                background: filter === f.value ? 'rgba(201,168,76,0.15)' : 'transparent',
                border: filter === f.value ? '1px solid #c9a84c' : '1px solid #1e3a5f',
                color: filter === f.value ? '#c9a84c' : '#4a6080',
                fontSize: '13px', fontWeight: '600'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div style={{ padding: '24px 32px' }}>
        {filteredNotifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4a6080' }}>
            <FiBell size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No notifications</p>
            <p>When you receive collaboration requests or meeting invites, they'll appear here</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '16px',
                  padding: '20px', background: notif.read ? '#0d1526' : '#111827',
                  border: notif.read ? '1px solid #1e3a5f' : '1px solid rgba(201,168,76,0.3)',
                  borderRadius: '12px', position: 'relative'
                }}
              >
                {/* Icon */}
                <div style={{
                  width: '44px', height: '44px', background: 'rgba(201,168,76,0.1)',
                  borderRadius: '12px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0
                }}>
                  {getIcon(notif.type)}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#e2e8f0', margin: 0 }}>
                      {notif.title}
                    </h3>
                    {!notif.read && (
                      <span style={{ background: '#c9a84c', width: '8px', height: '8px', borderRadius: '50%' }} />
                    )}
                    <span style={{ fontSize: '11px', color: '#4a6080', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiClock size={11} /> {getTimeAgo(notif.timestamp)}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#6b8099', margin: '0 0 12px' }}>{notif.message}</p>

                  {/* Action Buttons for Collaboration Requests */}
                  {notif.type === 'collaboration' && notif.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleAcceptRequest(notif.id)}
                        style={{
                          background: '#065f46', color: '#6ee7b7', border: 'none',
                          padding: '7px 14px', borderRadius: '8px', fontSize: '12px',
                          cursor: 'pointer', fontWeight: '600', display: 'flex',
                          alignItems: 'center', gap: '6px'
                        }}
                      >
                        <FiCheck size={12} /> Accept
                      </button>
                      <button
                        onClick={() => handleRejectRequest(notif.id)}
                        style={{
                          background: '#7f1d1d', color: '#fca5a5', border: 'none',
                          padding: '7px 14px', borderRadius: '8px', fontSize: '12px',
                          cursor: 'pointer', fontWeight: '600', display: 'flex',
                          alignItems: 'center', gap: '6px'
                        }}
                      >
                        <FiX size={12} /> Reject
                      </button>
                    </div>
                  )}

                  {/* Action for Meeting Notifications */}
                  {notif.type === 'meeting' && notif.status === 'pending' && (
                    <button
                      onClick={() => {/* Navigate to meeting detail */}}
                      style={{
                        background: 'rgba(99,102,241,0.15)', color: '#818cf8',
                        border: 'none', padding: '7px 14px', borderRadius: '8px',
                        fontSize: '12px', cursor: 'pointer', fontWeight: '600',
                        display: 'inline-flex', alignItems: 'center', gap: '6px'
                      }}
                    >
                      <FiCalendar size={12} /> View Meeting
                    </button>
                  )}
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => deleteNotification(notif.id)}
                  style={{
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    color: '#4a6080', padding: '4px', opacity: 0.5,
                    transition: 'opacity 0.3s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;