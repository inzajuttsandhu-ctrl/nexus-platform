import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import API from '../services/api';
import { FiSend, FiMessageCircle, FiUser, FiSearch } from 'react-icons/fi';

function Messages() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // Fetch all users for chat list
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users');
      const allUsers = res.data.data || [];
      const filtered = allUsers.filter(u => u._id !== user?.id);
      setUsers(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load messages when selected user changes
  useEffect(() => {
    if (selectedUser) {
      loadMessages();
    }
  }, [selectedUser]);

  const loadMessages = async () => {
    try {
      // For demo, we'll use localStorage to store messages
      const storedMessages = localStorage.getItem(`chat_${user?.id}_${selectedUser._id}`);
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save messages to localStorage
  const saveMessages = (updatedMessages) => {
    if (selectedUser) {
      localStorage.setItem(`chat_${user?.id}_${selectedUser._id}`, JSON.stringify(updatedMessages));
      localStorage.setItem(`chat_${selectedUser._id}_${user?.id}`, JSON.stringify(updatedMessages));
    }
  };

  // Socket listener for real-time messages
  useEffect(() => {
    if (socket && selectedUser) {
      const handleReceiveMessage = (data) => {
        if (data.from === selectedUser._id || data.to === selectedUser._id) {
          setMessages(prev => {
            const newMessages = [...prev, {
              _id: Date.now(),
              from: data.from,
              to: data.to,
              message: data.message,
              timestamp: new Date().toISOString()
            }];
            saveMessages(newMessages);
            return newMessages;
          });
        }
      };

      socket.on('receive-message', handleReceiveMessage);
      return () => socket.off('receive-message', handleReceiveMessage);
    }
  }, [socket, selectedUser]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;

    const messageData = {
      _id: Date.now(),
      from: user?.id,
      to: selectedUser._id,
      message: newMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, messageData]);
    saveMessages([...messages, messageData]);

    if (socket) {
      socket.emit('send-message', {
        to: selectedUser._id,
        from: user?.id,
        message: newMessage,
        gigId: null
      });
    }

    setNewMessage('');
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c' }}>Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', fontFamily: "'Segoe UI', sans-serif", display: 'flex' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Left Sidebar — Users List */}
      <div style={{
        width: '320px', background: '#0d1526', borderRight: '1px solid #1e3a5f',
        display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0
      }}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid #1e3a5f' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: 0 }}>Messages</h2>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: '1px solid #c9a84c', color: '#c9a84c', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>
              Back
            </button>
          </div>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080' }} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%', padding: '10px 10px 10px 38px',
                background: '#111827', border: '1px solid #1e3a5f',
                borderRadius: '8px', color: '#e2e8f0', outline: 'none',
                fontSize: '13px'
              }}
            />
          </div>
        </div>

        {/* Users List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#4a6080' }}>
              <FiMessageCircle size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>No conversations yet</p>
              <p style={{ fontSize: '12px' }}>Start by connecting with investors or entrepreneurs</p>
            </div>
          ) : (
            filteredUsers.map(u => (
              <div
                key={u._id}
                onClick={() => setSelectedUser(u)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px', borderRadius: '10px', cursor: 'pointer',
                  background: selectedUser?._id === u._id ? 'rgba(201,168,76,0.1)' : 'transparent',
                  border: selectedUser?._id === u._id ? '1px solid rgba(201,168,76,0.3)' : '1px solid transparent',
                  marginBottom: '4px'
                }}
              >
                <div style={{
                  width: '44px', height: '44px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', fontWeight: 'bold', color: '#0a0f1e', flexShrink: 0
                }}>
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: '600', color: '#e2e8f0', margin: '0 0 2px', fontSize: '14px' }}>{u.name}</p>
                  <p style={{ fontSize: '11px', color: '#c9a84c', margin: 0, textTransform: 'capitalize' }}>{u.role}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Side — Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
        {!selectedUser ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a6080' }}>
            <div style={{ textAlign: 'center' }}>
              <FiMessageCircle size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #1e3a5f', background: '#0d1526', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px', height: '40px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '16px', fontWeight: 'bold', color: '#0a0f1e'
              }}>
                {selectedUser.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 2px' }}>{selectedUser.name}</h3>
                <p style={{ fontSize: '11px', color: '#c9a84c', margin: 0, textTransform: 'capitalize' }}>{selectedUser.role}</p>
              </div>
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', background: '#0a0f1e' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: '#4a6080' }}>
                  <FiUser size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <p>No messages yet</p>
                  <p style={{ fontSize: '12px' }}>Send a message to start the conversation</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg._id}
                    style={{
                      display: 'flex',
                      justifyContent: msg.from === user?.id ? 'flex-end' : 'flex-start',
                      marginBottom: '16px'
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '70%',
                        padding: '10px 14px',
                        borderRadius: msg.from === user?.id ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: msg.from === user?.id ? 'linear-gradient(135deg, #c9a84c, #f0d080)' : '#1e3a5f',
                        color: msg.from === user?.id ? '#0a0f1e' : '#e2e8f0'
                      }}
                    >
                      <p style={{ margin: 0, fontSize: '14px', wordWrap: 'break-word' }}>{msg.message}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '10px', opacity: 0.6, textAlign: 'right' }}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid #1e3a5f', background: '#0d1526', display: 'flex', gap: '12px' }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                style={{
                  flex: 1, padding: '12px 16px',
                  background: '#111827', border: '1px solid #1e3a5f',
                  borderRadius: '24px', color: '#e2e8f0', outline: 'none',
                  fontSize: '14px'
                }}
              />
              <button
                onClick={sendMessage}
                style={{
                  width: '44px', height: '44px',
                  background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  border: 'none', borderRadius: '50%',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: '#0a0f1e'
                }}
              >
                <FiSend size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Messages;