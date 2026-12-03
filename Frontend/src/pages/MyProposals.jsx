import { useState, useEffect } from 'react';
import { getMyProposals, acceptNegotiation, declineNegotiation } from '../api/proposalAPI';
import Navbar from '../components/Navbar';

function MyProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const { data } = await getMyProposals();
        setProposals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, []);

  const handleAcceptOffer = async (proposalId) => {
    try {
      await acceptNegotiation(proposalId);
      alert('Offer accepted! 🎉');
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };
  const handleDeclineOffer = async (proposalId) => {
    try {
      await declineNegotiation(proposalId);
      alert('Offer declined');
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    negotiating: 'bg-blue-100 text-blue-700',
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto mt-8 px-6">
        <h1 className="text-2xl font-bold mb-6">My Proposals</h1>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : proposals.length === 0 ? (
          <p className="text-gray-500">You haven't submitted any proposals yet.</p>
        ) : (
          <div className="space-y-4">
            {proposals.map((p) => (
              <div key={p._id} className="bg-white rounded-lg shadow p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg">{p.gig?.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded capitalize ${statusColor[p.status]}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{p.description}</p>
                <div className="flex gap-4 text-sm text-gray-500">
                  <span>Bid: ₹{p.bidAmount}</span>
                  <span>Est. {p.estimatedDays} days</span>
                  <span>Gig Budget: ₹{p.gig?.budget?.min} - ₹{p.gig?.budget?.max}</span>
                </div>

                {p.status === 'negotiating' && (
                  <div className="mt-3 bg-blue-50 border border-blue-200 rounded p-3">
                    <p className="text-sm text-blue-800 mb-2">
                      💬 Client sent a counter-offer: <strong>₹{p.negotiatedAmount}</strong>
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAcceptOffer(p._id)}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        Accept Offer
                      </button>
                      <button
                        onClick={() => handleDeclineOffer(p._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyProposals;