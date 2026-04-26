import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { FiUpload, FiFile, FiDownload, FiTrash2, FiEye, FiPlus, FiX, FiCheck, FiClock } from 'react-icons/fi';

function Documents() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // all, signed, pending

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await API.get('/documents');
      setDocuments(res.data.data || []);
    } catch (err) {
      console.error(err);
      // If API fails, use demo data
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!uploadTitle || !uploadFile) {
      alert('Please fill title and select a file');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('title', uploadTitle);
    formData.append('file', uploadFile);

    try {
      const res = await API.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setDocuments([res.data.data, ...documents]);
      setShowUploadModal(false);
      setUploadTitle('');
      setUploadFile(null);
      alert('Document uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await API.delete(`/documents/${id}`);
        setDocuments(documents.filter(doc => doc._id !== id));
        alert('Document deleted');
      } catch (err) {
        alert('Delete failed');
      }
    }
  };

  const downloadDocument = (url, title) => {
    window.open(url, '_blank');
  };

  const filteredDocuments = documents.filter(doc => {
    if (activeTab === 'signed') return doc.status === 'signed';
    if (activeTab === 'pending') return doc.status === 'pending';
    return true;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'signed': return { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', text: 'Signed' };
      case 'pending': return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', text: 'Pending' };
      case 'draft': return { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', text: 'Draft' };
      default: return { color: '#c9a84c', bg: 'rgba(201,168,76,0.1)', text: status };
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('word')) return '📝';
    if (fileType?.includes('excel')) return '📊';
    return '📁';
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c' }}>Loading documents...</p>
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
              <FiFile size={24} /> Documents
            </h1>
            <p style={{ color: '#4a6080', fontSize: '14px', margin: 0 }}>Manage your pitch decks, contracts, and agreements</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                color: '#0a0f1e', border: 'none', padding: '10px 20px',
                borderRadius: '10px', fontWeight: '700', cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              <FiUpload size={16} /> Upload Document
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'transparent', border: '1px solid #4a6080',
                color: '#4a6080', padding: '10px 20px', borderRadius: '10px',
                cursor: 'pointer', fontWeight: '600', fontSize: '14px'
              }}
            >
              ← Back
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          {[
            { value: 'all', label: 'All Documents', count: documents.length },
            { value: 'pending', label: 'Pending Signature', count: documents.filter(d => d.status === 'pending').length },
            { value: 'signed', label: 'Signed', count: documents.filter(d => d.status === 'signed').length },
          ].map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              style={{
                padding: '8px 20px', borderRadius: '20px', cursor: 'pointer',
                background: activeTab === tab.value ? 'rgba(201,168,76,0.15)' : 'transparent',
                border: activeTab === tab.value ? '1px solid #c9a84c' : '1px solid #1e3a5f',
                color: activeTab === tab.value ? '#c9a84c' : '#4a6080',
                fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px'
              }}
            >
              {tab.label}
              <span style={{
                background: activeTab === tab.value ? 'rgba(201,168,76,0.2)' : '#1e3a5f',
                padding: '2px 8px', borderRadius: '12px', fontSize: '11px'
              }}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <div style={{ padding: '24px 32px' }}>
        {filteredDocuments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4a6080' }}>
            <FiFile size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No documents yet</p>
            <p>Upload your first document to get started</p>
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                marginTop: '20px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                color: '#0a0f1e', border: 'none', padding: '10px 24px',
                borderRadius: '10px', fontWeight: '600', cursor: 'pointer'
              }}
            >
              + Upload Document
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredDocuments.map((doc) => {
              const status = getStatusBadge(doc.status);
              return (
                <div
                  key={doc._id}
                  style={{
                    background: '#0d1526', border: '1px solid #1e3a5f',
                    borderRadius: '12px', padding: '20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    transition: 'all 0.3s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                    {/* Icon */}
                    <div style={{
                      width: '48px', height: '48px', background: 'rgba(201,168,76,0.1)',
                      borderRadius: '10px', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '24px'
                    }}>
                      {getFileIcon(doc.fileType)}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e2e8f0', margin: 0 }}>
                          {doc.title}
                        </h3>
                        <span style={{
                          background: status.bg, color: status.color,
                          padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600'
                        }}>
                          {status.text}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#4a6080' }}>
                        <span>Uploaded by: {doc.uploadedBy?.name || 'You'}</span>
                        <span>📅 {new Date(doc.createdAt).toLocaleDateString()}</span>
                        {doc.fileType && <span>📄 {doc.fileType.split('/')[1]?.toUpperCase()}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => downloadDocument(doc.fileUrl, doc.title)}
                      style={{
                        background: 'rgba(99,102,241,0.15)', color: '#818cf8',
                        border: 'none', padding: '8px 12px', borderRadius: '8px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        fontSize: '13px', fontWeight: '600'
                      }}
                    >
                      <FiEye size={14} /> View
                    </button>
                    <button
                      onClick={() => downloadDocument(doc.fileUrl, doc.title)}
                      style={{
                        background: 'rgba(34,197,94,0.15)', color: '#22c55e',
                        border: 'none', padding: '8px 12px', borderRadius: '8px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        fontSize: '13px', fontWeight: '600'
                      }}
                    >
                      <FiDownload size={14} /> Download
                    </button>
                    <button
                      onClick={() => deleteDocument(doc._id)}
                      style={{
                        background: 'rgba(239,68,68,0.15)', color: '#ef4444',
                        border: 'none', padding: '8px 12px', borderRadius: '8px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        fontSize: '13px', fontWeight: '600'
                      }}
                    >
                      <FiTrash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }}>
          <div style={{
            background: '#0d1526', border: '1px solid #1e3a5f',
            borderRadius: '20px', width: '100%', maxWidth: '500px',
            padding: '28px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#e2e8f0', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiUpload /> Upload Document
              </h2>
              <button onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', color: '#4a6080', cursor: 'pointer', fontSize: '20px' }}>
                <FiX />
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                Document Title *
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Investment Pitch Deck, Contract Agreement"
                style={{
                  width: '100%', padding: '12px', background: '#111827',
                  border: '1px solid #1e3a5f', borderRadius: '8px',
                  color: '#e2e8f0', outline: 'none', fontSize: '14px'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#c9a84c', marginBottom: '6px' }}>
                Select File *
              </label>
              <div style={{
                border: '2px dashed #1e3a5f', borderRadius: '12px', padding: '30px',
                textAlign: 'center', cursor: 'pointer', background: '#111827'
              }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  setUploadFile(e.dataTransfer.files[0]);
                }}
                onClick={() => document.getElementById('fileInput').click()}
              >
                <input
                  id="fileInput"
                  type="file"
                  style={{ display: 'none' }}
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  accept=".pdf,.doc,.docx,.jpg,.png"
                />
                {uploadFile ? (
                  <div>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📄</div>
                    <p style={{ color: '#c9a84c', fontWeight: '600', margin: 0 }}>{uploadFile.name}</p>
                    <p style={{ color: '#4a6080', fontSize: '12px', marginTop: '4px' }}>
                      {(uploadFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '40px', marginBottom: '8px' }}>📁</div>
                    <p style={{ color: '#4a6080', margin: 0 }}>Drag & drop or click to upload</p>
                    <p style={{ color: '#2d4060', fontSize: '12px', marginTop: '4px' }}>
                      PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowUploadModal(false)}
                style={{
                  flex: 1, padding: '12px', background: 'transparent',
                  border: '1px solid #1e3a5f', color: '#4a6080',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading}
                style={{
                  flex: 1, padding: '12px',
                  background: uploading ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  color: '#0a0f1e', border: 'none', borderRadius: '8px',
                  cursor: uploading ? 'not-allowed' : 'pointer', fontWeight: '700'
                }}
              >
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Documents;