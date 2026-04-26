import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

function AdminPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    const fetchData = async () => {
      try {
        const [usersRes, statsRes] = await Promise.all([
          API.get('/admin/users'),
          API.get('/admin/stats')
        ]);
        setUsers(usersRes.data.data || []);
        setStats(statsRes.data.stats || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const deleteUser = async (id) => {
    if (window.confirm('Delete this user?')) {
      try {
        await API.delete(`/admin/users/${id}`);
        setUsers(users.filter(u => u._id !== id));
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><div className="text-[#8B5E3C] text-xl">Loading...</div></div>;
  }

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><div className="text-red-500 text-xl">Access Denied</div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-[#8B5E3C] text-white p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <button onClick={logout} className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700">Logout</button>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 text-center"><div className="text-3xl font-bold text-[#8B5E3C]">{stats.totalUsers || 0}</div><div className="text-gray-500">Total Users</div></div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center"><div className="text-3xl font-bold text-[#8B5E3C]">{stats.totalEntrepreneurs || 0}</div><div className="text-gray-500">Entrepreneurs</div></div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center"><div className="text-3xl font-bold text-[#8B5E3C]">{stats.totalInvestors || 0}</div><div className="text-gray-500">Investors</div></div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center"><div className="text-3xl font-bold text-[#8B5E3C]">{stats.totalMeetings || 0}</div><div className="text-gray-500">Meetings</div></div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">All Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Email</th><th className="p-3 text-left">Role</th><th className="p-3 text-left">Actions</th></tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id} className="border-t">
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded text-xs ${user.role === 'investor' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{user.role}</span></td>
                    <td className="p-3"><button onClick={() => deleteUser(user._id)} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;