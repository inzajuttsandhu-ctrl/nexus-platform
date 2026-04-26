import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { FiSearch, FiUserPlus, FiCheck, FiX } from 'react-icons/fi';

function FindInvestors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sentRequests, setSentRequests] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users');
      const allUsers = res.data.data || [];
      const filtered = allUsers.filter(u => 
        u.role === 'investor' && u._id !== user?.id
      );
      setInvestors(filtered);
      
      // Check existing collaboration requests
      const collabRes = await API.get('/collaboration/sent');
      const sent = collabRes.data.data || [];
      setSentRequests(sent.map(s => s.to));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendRequest = async (investorId) => {
    try {
      await API.post('/collaboration', {
        to: investorId,
        message: `Hi! I'm interested in connecting. I have a promising startup and would love to discuss potential investment opportunities.`
      });
      setSentRequests([...sentRequests, investorId]);
      alert('Request sent successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    }
  };

  const filteredInvestors = investors.filter(investor =>
    investor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    investor.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c' }}>Loading investors...</p>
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
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#e2e8f0', margin: '0 0 4px' }}>Find Investors</h1>
            <p style={{ color: '#4a6080', fontSize: '14px', margin: 0 }}>Connect with investors who are actively looking for opportunities</p>
          </div>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: '1px solid #c9a84c', color: '#c9a84c', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '24px 32px' }}>
        <div style={{ display: 'flex', gap: '12px', maxWidth: '400px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080' }} />
            <input
              type="text"
              placeholder="Search investors by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%', padding: '12px 12px 12px 40px',
                background: '#111827', border: '1px solid #1e3a5f',
                borderRadius: '10px', color: '#e2e8f0', outline: 'none',
                fontSize: '14px'
              }}
            />
          </div>
        </div>
      </div>

      {/* Investors Grid */}
      <div style={{ padding: '0 32px 32px 32px' }}>
        {filteredInvestors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#4a6080' }}>
            <div style={{ fontSize: '60px', marginBottom: '16px' }}>🔍</div>
            <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No investors found</p>
            <p>Try adjusting your search or check back later</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {filteredInvestors.map((investor) => {
              const isRequestSent = sentRequests.includes(investor._id);
              return (
                <div key={investor._id} style={{ background: '#0d1526', border: '1px solid #1e3a5f', borderRadius: '16px', padding: '24px' }}>
                  {/* Avatar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{
                      width: '60px', height: '60px',
                      background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                      borderRadius: '50%', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '24px', fontWeight: 'bold',
                      color: '#0a0f1e'
                    }}>
                      {investor.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 4px' }}>{investor.name}</h3>
                      <p style={{ fontSize: '12px', color: '#4a6080', margin: 0 }}>{investor.email}</p>
                    </div>
                  </div>

                  {/* Investor Profile Info */}
                  <div style={{ marginBottom: '16px' }}>
                    {investor.investorProfile?.stages?.length > 0 && (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        {investor.investorProfile.stages.map((stage, idx) => (
                          <span key={idx} style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                            {stage}
                          </span>
                        ))}
                      </div>
                    )}
                    {investor.investorProfile?.interests?.length > 0 && (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        {investor.investorProfile.interests.slice(0, 3).map((interest, idx) => (
                          <span key={idx} style={{ background: 'rgba(201,168,76,0.1)', color: '#c9a84c', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}
                    {investor.investorProfile?.investmentRange?.min > 0 && (
                      <p style={{ fontSize: '13px', color: '#4a6080', margin: 0 }}>
                        Investment Range: ${investor.investorProfile.investmentRange.min / 1000}k - ${investor.investorProfile.investmentRange.max / 1000}k
                      </p>
                    )}
                    {investor.investorProfile?.investmentsCount > 0 && (
                      <p style={{ fontSize: '13px', color: '#4a6080', margin: '4px 0 0 0' }}>
                        📊 {investor.investorProfile.investmentsCount} investments made
                      </p>
                    )}
                  </div>

                  {/* Action Button */}
                  {isRequestSent ? (
                    <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                      <span style={{ color: '#22c55e', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <FiCheck size={14} /> Request Sent
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() => sendRequest(investor._id)}
                      style={{
                        width: '100%', padding: '12px',
                        background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                        color: '#0a0f1e', border: 'none', borderRadius: '10px',
                        fontWeight: '700', fontSize: '14px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        gap: '8px'
                      }}
                    >
                      <FiUserPlus size={16} /> Connect
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default FindInvestors;