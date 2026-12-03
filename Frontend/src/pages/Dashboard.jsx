import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getRecommendedGigs } from '../api/gigAPI';
import Navbar from '../components/Navbar';

function Dashboard() {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [recommended, setRecommended] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(false);
  const [recommendError, setRecommendError] = useState('');

  useEffect(() => {
    if (userInfo?.role === 'freelancer') {
      fetchRecommended();
    }
  }, [userInfo]);

  const fetchRecommended = async () => {
    setLoadingRecommended(true);
    setRecommendError('');
    try {
      const { data } = await getRecommendedGigs();
      setRecommended(data);
    } catch (err) {
      setRecommendError(err.response?.data?.message || 'Add skills to your profile to see recommendations');
    } finally {
      setLoadingRecommended(false);
    }
  };

  const getSubtitle = () => {
    if (userInfo?.role === 'client') return 'Manage your gigs and find the perfect freelancer.';
    if (userInfo?.role === 'admin') return 'Monitor platform activity and manage users.';
    return 'Explore gigs that match your skills.';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto mt-10 px-6">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {userInfo?.name}! 👋</h1>
        <p className="text-gray-600 mb-8">{getSubtitle()}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-semibold text-gray-800 mb-1">Browse Gigs</h3>
            <p className="text-sm text-gray-500">See all available opportunities</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-semibold text-gray-800 mb-1">Your Profile</h3>
            <p className="text-sm text-gray-500">Update your skills and portfolio</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-semibold text-gray-800 mb-1">
              {userInfo?.role === 'client' ? 'Your Posted Gigs' : 'Your Proposals'}
            </h3>
            <p className="text-sm text-gray-500">Track your activity</p>
          </div>
        </div>

        {/* AI-Powered Recommended Gigs — freelancer only */}
        {userInfo?.role === 'freelancer' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                🤖 Recommended for You
              </h2>
              <span className="text-xs text-gray-400">Based on your skills</span>
            </div>

            {loadingRecommended ? (
              <p className="text-sm text-gray-500">Finding best matches...</p>
            ) : recommendError ? (
              <p className="text-sm text-gray-500">{recommendError}</p>
            ) : recommended.length === 0 ? (
              <p className="text-sm text-gray-500">No matching gigs found right now.</p>
            ) : (
              <div className="space-y-3">
                {recommended.map(({ gig, matchScore }) => (
                  <div
                    key={gig._id}
                    onClick={() => navigate(`/gigs/${gig._id}`)}
                    className="border rounded-lg p-4 hover:shadow-md hover:border-blue-300 cursor-pointer transition"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold text-gray-800">{gig.title}</h3>
                      <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full whitespace-nowrap ml-2">
                        {matchScore}% match
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2 line-clamp-1">{gig.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {gig.skillsRequired?.map((skill, i) => (
                        <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">
                      ₹{gig.budget?.min} - ₹{gig.budget?.max}
                    </span>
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

export default Dashboard;