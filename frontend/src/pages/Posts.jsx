import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { FiPlus, FiHeart, FiMessageCircle, FiShare2, FiMoreHorizontal, FiThumbsUp, FiSend, FiX, FiImage } from 'react-icons/fi';

function Posts() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState(null);
  const [creating, setCreating] = useState(false);
  const [commentText, setCommentText] = useState({});

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      // Demo data — in real app, fetch from API
      const demoPosts = [
        {
          _id: '1',
          author: { name: user?.name || 'Admin', role: user?.role, id: user?.id },
          content: 'Excited to announce that we just closed a $2.5M funding round! 🚀 Huge thanks to our amazing investors and team. The future is bright!',
          image: null,
          likes: 24,
          comments: [
            { id: 'c1', author: { name: 'Sarah Chen', role: 'investor' }, content: 'Congratulations! Well deserved!', createdAt: new Date() },
            { id: 'c2', author: { name: 'Mike Ross', role: 'entrepreneur' }, content: 'Amazing news! Keep growing!', createdAt: new Date() }
          ],
          shares: 5,
          createdAt: new Date(),
          likedByUser: false
        },
        {
          _id: '2',
          author: { name: 'Investor Network', role: 'investor', id: 'inv1' },
          content: 'Looking for promising startups in AI and FinTech. If you\'re building something exciting, DM me! Investment range: $250K - $1.5M',
          image: null,
          likes: 56,
          comments: [],
          shares: 12,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          likedByUser: true
        },
        {
          _id: '3',
          author: { name: user?.name || 'Startup Founder', role: user?.role, id: user?.id },
          content: 'Just launched our MVP! Check out the demo here: https://nexus-demo.vercel.app Looking for early adopters and feedback. DM for early access!',
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
          likes: 89,
          comments: [
            { id: 'c3', author: { name: 'Angel Investor', role: 'investor' }, content: 'Looks promising! Would love to schedule a call.', createdAt: new Date() }
          ],
          shares: 23,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          likedByUser: false
        }
      ];
      setPosts(demoPosts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = (postId) => {
    setPosts(posts.map(post => 
      post._id === postId 
        ? { ...post, likes: post.likedByUser ? post.likes - 1 : post.likes + 1, likedByUser: !post.likedByUser }
        : post
    ));
  };

  const handleComment = (postId) => {
    if (!commentText[postId]?.trim()) return;
    
    const newComment = {
      id: Date.now(),
      author: { name: user?.name, role: user?.role },
      content: commentText[postId],
      createdAt: new Date()
    };
    
    setPosts(posts.map(post =>
      post._id === postId
        ? { ...post, comments: [...post.comments, newComment] }
        : post
    ));
    setCommentText({ ...commentText, [postId]: '' });
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      alert('Please write something');
      return;
    }

    setCreating(true);
    const newPost = {
      _id: Date.now(),
      author: { name: user?.name, role: user?.role, id: user?.id },
      content: newPostContent,
      image: newPostImage ? URL.createObjectURL(newPostImage) : null,
      likes: 0,
      comments: [],
      shares: 0,
      createdAt: new Date(),
      likedByUser: false
    };
    
    setPosts([newPost, ...posts]);
    setShowCreateModal(false);
    setNewPostContent('');
    setNewPostImage(null);
    setCreating(false);
    alert('Post created successfully!');
  };

  const getTimeAgo = (timestamp) => {
    const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #1e3a5f', borderTop: '3px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ color: '#c9a84c' }}>Loading posts...</p>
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
              📝 Posts & Updates
            </h1>
            <p style={{ color: '#4a6080', fontSize: '14px', margin: 0 }}>Share updates, achievements, and connect with the community</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setShowCreateModal(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                color: '#0a0f1e', border: 'none', padding: '10px 20px',
                borderRadius: '10px', fontWeight: '700', cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              <FiPlus size={16} /> Create Post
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
      </div>

      {/* Posts Feed */}
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4a6080' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📝</div>
            <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No posts yet</p>
            <p>Be the first to share an update!</p>
            <button
              onClick={() => setShowCreateModal(true)}
              style={{
                marginTop: '20px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                color: '#0a0f1e', border: 'none', padding: '10px 24px',
                borderRadius: '10px', fontWeight: '600', cursor: 'pointer'
              }}
            >
              + Create Post
            </button>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post._id}
              style={{
                background: '#0d1526', border: '1px solid #1e3a5f',
                borderRadius: '16px', marginBottom: '20px', overflow: 'hidden'
              }}
            >
              {/* Post Header */}
              <div style={{ padding: '20px 20px 12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '44px', height: '44px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px', fontWeight: 'bold', color: '#0a0f1e'
                  }}>
                    {post.author.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontWeight: '700', color: '#e2e8f0', margin: '0 0 2px' }}>{post.author.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        background: post.author.role === 'investor' ? 'rgba(99,102,241,0.15)' : 'rgba(201,168,76,0.15)',
                        color: post.author.role === 'investor' ? '#818cf8' : '#c9a84c',
                        padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: '600'
                      }}>
                        {post.author.role}
                      </span>
                      <span style={{ fontSize: '11px', color: '#4a6080' }}>{getTimeAgo(post.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <button style={{ background: 'none', border: 'none', color: '#4a6080', cursor: 'pointer' }}>
                  <FiMoreHorizontal size={18} />
                </button>
              </div>

              {/* Post Content */}
              <div style={{ padding: '0 20px 12px 20px' }}>
                <p style={{ color: '#e2e8f0', fontSize: '15px', lineHeight: '1.5', margin: 0 }}>
                  {post.content}
                </p>
                {post.image && (
                  <img
                    src={post.image}
                    alt="Post"
                    style={{
                      width: '100%', borderRadius: '12px', marginTop: '12px',
                      maxHeight: '400px', objectFit: 'cover'
                    }}
                  />
                )}
              </div>

              {/* Post Stats */}
              <div style={{ padding: '8px 20px', borderTop: '1px solid #1e3a5f', borderBottom: '1px solid #1e3a5f', display: 'flex', gap: '16px', color: '#4a6080', fontSize: '13px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FiThumbsUp size={14} /> {post.likes} likes
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FiMessageCircle size={14} /> {post.comments.length} comments
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FiShare2 size={14} /> {post.shares} shares
                </span>
              </div>

              {/* Actions */}
              <div style={{ padding: '8px 20px', display: 'flex', gap: '16px' }}>
                <button
                  onClick={() => handleLike(post._id)}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '8px', padding: '8px', background: 'transparent',
                    border: 'none', borderRadius: '8px', cursor: 'pointer',
                    color: post.likedByUser ? '#c9a84c' : '#4a6080',
                    fontWeight: '600', fontSize: '14px'
                  }}
                >
                  <FiThumbsUp size={16} /> Like
                </button>
                <button
                  onClick={() => document.getElementById(`comment-input-${post._id}`)?.focus()}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '8px', padding: '8px', background: 'transparent',
                    border: 'none', borderRadius: '8px', cursor: 'pointer',
                    color: '#4a6080', fontWeight: '600', fontSize: '14px'
                  }}
                >
                  <FiMessageCircle size={16} /> Comment
                </button>
                <button
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '8px', padding: '8px', background: 'transparent',
                    border: 'none', borderRadius: '8px', cursor: 'pointer',
                    color: '#4a6080', fontWeight: '600', fontSize: '14px'
                  }}
                >
                  <FiShare2 size={16} /> Share
                </button>
              </div>

              {/* Comments Section */}
              {post.comments.length > 0 && (
                <div style={{ padding: '12px 20px', borderTop: '1px solid #1e3a5f', background: '#0a0f1e' }}>
                  {post.comments.map((comment) => (
                    <div key={comment.id} style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                      <div style={{
                        width: '28px', height: '28px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', fontWeight: 'bold', color: '#0a0f1e', flexShrink: 0
                      }}>
                        {comment.author.name?.[0]?.toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ background: '#0d1526', borderRadius: '12px', padding: '8px 12px' }}>
                          <span style={{ fontWeight: '600', color: '#c9a84c', fontSize: '12px' }}>{comment.author.name}</span>
                          <span style={{ color: '#4a6080', fontSize: '10px', marginLeft: '8px' }}>{getTimeAgo(comment.createdAt)}</span>
                          <p style={{ color: '#e2e8f0', fontSize: '13px', margin: '4px 0 0 0' }}>{comment.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Comment Input */}
              <div style={{ padding: '12px 20px 16px 20px', borderTop: '1px solid #1e3a5f', display: 'flex', gap: '10px' }}>
                <div style={{
                  width: '32px', height: '32px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '13px', fontWeight: 'bold', color: '#0a0f1e', flexShrink: 0
                }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, display: 'flex', gap: '8px' }}>
                  <input
                    id={`comment-input-${post._id}`}
                    type="text"
                    value={commentText[post._id] || ''}
                    onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleComment(post._id)}
                    placeholder="Write a comment..."
                    style={{
                      flex: 1, padding: '10px 14px', background: '#111827',
                      border: '1px solid #1e3a5f', borderRadius: '20px',
                      color: '#e2e8f0', outline: 'none', fontSize: '13px'
                    }}
                  />
                  <button
                    onClick={() => handleComment(post._id)}
                    style={{
                      width: '36px', height: '36px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                      border: 'none', borderRadius: '50%', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                  >
                    <FiSend size={14} color="#0a0f1e" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }}>
          <div style={{
            background: '#0d1526', border: '1px solid #1e3a5f',
            borderRadius: '20px', width: '100%', maxWidth: '600px',
            padding: '28px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#e2e8f0', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiPlus /> Create Post
              </h2>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', color: '#4a6080', cursor: 'pointer', fontSize: '20px' }}>
                <FiX />
              </button>
            </div>

            {/* User info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '44px', height: '44px', background: 'linear-gradient(135deg, #c9a84c, #f0d080)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', fontWeight: 'bold', color: '#0a0f1e'
              }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: '700', color: '#e2e8f0', margin: '0 0 2px' }}>{user?.name}</p>
                <span style={{
                  background: user?.role === 'investor' ? 'rgba(99,102,241,0.15)' : 'rgba(201,168,76,0.15)',
                  color: user?.role === 'investor' ? '#818cf8' : '#c9a84c',
                  padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: '600'
                }}>
                  {user?.role}
                </span>
              </div>
            </div>

            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="What's on your mind? Share updates, achievements, or ask questions..."
              rows="5"
              style={{
                width: '100%', padding: '14px', background: '#111827',
                border: '1px solid #1e3a5f', borderRadius: '12px',
                color: '#e2e8f0', outline: 'none', fontSize: '14px',
                resize: 'none', marginBottom: '16px'
              }}
            />

            {/* Image Upload */}
            <div style={{
              border: '2px dashed #1e3a5f', borderRadius: '12px', padding: '16px',
              textAlign: 'center', cursor: 'pointer', marginBottom: '20px',
              background: '#111827'
            }}
              onClick={() => document.getElementById('postImageInput').click()}
            >
              <input
                id="postImageInput"
                type="file"
                style={{ display: 'none' }}
                accept="image/*"
                onChange={(e) => setNewPostImage(e.target.files[0])}
              />
              {newPostImage ? (
                <div>
                  <img src={URL.createObjectURL(newPostImage)} alt="Preview" style={{ maxHeight: '150px', borderRadius: '8px' }} />
                  <p style={{ color: '#c9a84c', marginTop: '8px' }}>Click to change</p>
                </div>
              ) : (
                <div>
                  <FiImage size={32} style={{ color: '#4a6080', marginBottom: '8px' }} />
                  <p style={{ color: '#4a6080', margin: 0 }}>Click to add an image</p>
                  <p style={{ color: '#2d4060', fontSize: '12px', marginTop: '4px' }}>Optional</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{
                  flex: 1, padding: '12px', background: 'transparent',
                  border: '1px solid #1e3a5f', color: '#4a6080',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePost}
                disabled={creating}
                style={{
                  flex: 1, padding: '12px',
                  background: creating ? '#4a6080' : 'linear-gradient(135deg, #c9a84c, #f0d080)',
                  color: '#0a0f1e', border: 'none', borderRadius: '8px',
                  cursor: creating ? 'not-allowed' : 'pointer', fontWeight: '700'
                }}
              >
                {creating ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Posts;