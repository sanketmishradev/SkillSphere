import { useState, useEffect } from 'react';
import {
  getAllUsers,
  toggleSuspendUser,
  verifyFreelancer,
  getAllGigsAdmin,
  toggleApproveGig,
  getAnalytics,
} from '../api/adminAPI';
import { getAllDisputes, resolveDispute } from '../api/disputeAPI';
import Navbar from '../components/Navbar';

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [resolutionInputs, setResolutionInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  const fetchData = async () => {
    try {
      const [analyticsRes, usersRes, gigsRes, disputesRes] = await Promise.all([
        getAnalytics(),
        getAllUsers(),
        getAllGigsAdmin(),
        getAllDisputes(),
      ]);
      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data);
      setGigs(gigsRes.data);
      setDisputes(disputesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSuspend = async (userId) => {
    await toggleSuspendUser(userId);
    fetchData();
  };

  const handleVerify = async (userId) => {
    try {
      await verifyFreelancer(userId);
      alert('Freelancer verified! ✅');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not verify — user may not have a profile yet');
    }
  };

  const handleApproveGig = async (gigId) => {
    await toggleApproveGig(gigId);
    fetchData();
  };

  const handleResolveDispute = async (disputeId, status) => {
    const note = resolutionInputs[disputeId] || '';
    try {
      await resolveDispute(disputeId, { status, resolutionNote: note });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center mt-10 text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-5xl mx-auto mt-8 px-6">
        <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

        {/* Analytics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Total Users</p>
            <p className="text-2xl font-bold">{analytics?.totalUsers}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Total Gigs</p>
            <p className="text-2xl font-bold">{analytics?.totalGigs}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Open Gigs</p>
            <p className="text-2xl font-bold">{analytics?.openGigs}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold">₹{analytics?.totalRevenue}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Clients</p>
            <p className="text-2xl font-bold">{analytics?.totalClients}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Freelancers</p>
            <p className="text-2xl font-bold">{analytics?.totalFreelancers}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Completed Gigs</p>
            <p className="text-2xl font-bold">{analytics?.completedGigs}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-500">Job Success Rate</p>
            <p className="text-2xl font-bold">{analytics?.jobSuccessRate}%</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded text-sm font-medium ${
              activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('gigs')}
            className={`px-4 py-2 rounded text-sm font-medium ${
              activeTab === 'gigs' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Gigs
          </button>
          <button
            onClick={() => setActiveTab('disputes')}
            className={`px-4 py-2 rounded text-sm font-medium ${
              activeTab === 'disputes' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Disputes {disputes.filter((d) => d.status === 'open').length > 0 && (
              <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full ml-1">
                {disputes.filter((d) => d.status === 'open').length}
              </span>
            )}
          </button>
        </div>

        {/* Users Table */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-lg font-semibold p-4 border-b">All Users</h2>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Email</th>
                  <th className="text-left p-3">Role</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Verified</th>
                  <th className="text-left p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t">
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3 capitalize">{u.role}</td>
                    <td className="p-3">
                      {u.isSuspended ? (
                        <span className="text-red-600">Suspended</span>
                      ) : (
                        <span className="text-green-600">Active</span>
                      )}
                    </td>
                    <td className="p-3">
                      {u.role === 'freelancer' ? (
                        u.isVerified ? (
                          <span className="text-blue-600">✅ Verified</span>
                        ) : (
                          <span className="text-gray-400">Not Verified</span>
                        )
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSuspend(u._id)}
                          className={`px-3 py-1 rounded text-xs ${
                            u.isSuspended
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        </button>
                        {u.role === 'freelancer' && (
                          <button
                            onClick={() => handleVerify(u._id)}
                            className="px-3 py-1 rounded text-xs bg-blue-100 text-blue-700 hover:bg-blue-200"
                          >
                            Verify
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Gigs Table */}
        {activeTab === 'gigs' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-lg font-semibold p-4 border-b">All Gigs</h2>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3">Title</th>
                  <th className="text-left p-3">Client</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Approval</th>
                  <th className="text-left p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {gigs.map((g) => (
                  <tr key={g._id} className="border-t">
                    <td className="p-3">{g.title}</td>
                    <td className="p-3">{g.client?.name}</td>
                    <td className="p-3 capitalize">{g.status}</td>
                    <td className="p-3">
                      {g.isApproved ? (
                        <span className="text-green-600">Approved</span>
                      ) : (
                        <div>
                          <span className="text-red-600">Flagged</span>
                          {g.flagReason && <p className="text-xs text-gray-400">{g.flagReason}</p>}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleApproveGig(g._id)}
                        className={`px-3 py-1 rounded text-xs ${
                          g.isApproved
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {g.isApproved ? 'Flag' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Disputes Table */}
        {activeTab === 'disputes' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-lg font-semibold p-4 border-b">All Disputes</h2>
            {disputes.length === 0 ? (
              <p className="p-4 text-sm text-gray-500">No disputes raised yet.</p>
            ) : (
              <div className="divide-y">
                {disputes.map((d) => (
                  <div key={d._id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-sm">{d.gig?.title}</h3>
                      <span
                        className={`text-xs px-2 py-1 rounded capitalize ${
                          d.status === 'open'
                            ? 'bg-red-100 text-red-700'
                            : d.status === 'under-review'
                            ? 'bg-yellow-100 text-yellow-700'
                            : d.status === 'resolved'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>{d.raisedBy?.name}</strong> raised a dispute against{' '}
                      <strong>{d.against?.name}</strong>
                    </p>
                    <p className="text-sm text-gray-500 mb-3">{d.reason}</p>

                    {d.resolutionNote && (
                      <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded mb-3">
                        Resolution: {d.resolutionNote}
                      </p>
                    )}

                    {(d.status === 'open' || d.status === 'under-review') && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder="Resolution note..."
                          value={resolutionInputs[d._id] || ''}
                          onChange={(e) =>
                            setResolutionInputs({ ...resolutionInputs, [d._id]: e.target.value })
                          }
                          className="w-full border rounded px-2 py-1 text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleResolveDispute(d._id, 'under-review')}
                            className="bg-yellow-500 text-white px-3 py-1 rounded text-xs hover:bg-yellow-600"
                          >
                            Mark Under Review
                          </button>
                          <button
                            onClick={() => handleResolveDispute(d._id, 'resolved')}
                            className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                          >
                            Resolve
                          </button>
                          <button
                            onClick={() => handleResolveDispute(d._id, 'rejected')}
                            className="bg-gray-400 text-white px-3 py-1 rounded text-xs hover:bg-gray-500"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;