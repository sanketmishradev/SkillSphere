import { useState, useEffect } from 'react';
import { getFreelancerAnalytics } from '../api/analyticsAPI';
import Navbar from '../components/Navbar';

function FreelancerAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await getFreelancerAnalytics();
        setAnalytics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center mt-10 text-gray-500">Loading...</p>
      </div>
    );
  }

  const successRate =
    analytics?.totalProposals > 0
      ? ((analytics.acceptedProposals / analytics.totalProposals) * 100).toFixed(0)
      : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto mt-8 px-6">
        <h1 className="text-2xl font-bold mb-6">Your Analytics</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Total Earnings</p>
            <p className="text-3xl font-bold text-green-600">₹{analytics?.totalEarnings || 0}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Average Rating</p>
            <p className="text-3xl font-bold text-yellow-500">
              {analytics?.averageRating || 0} <span className="text-xl">⭐</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">{analytics?.totalReviews || 0} review(s)</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Proposal Success Rate</p>
            <p className="text-3xl font-bold text-blue-600">{successRate}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Gigs Applied To</p>
            <p className="text-2xl font-bold">{analytics?.totalApplications || 0}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Proposals Submitted</p>
            <p className="text-2xl font-bold">{analytics?.totalProposals || 0}</p>
            <p className="text-xs text-gray-400 mt-1">
              {analytics?.acceptedProposals || 0} accepted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FreelancerAnalytics;