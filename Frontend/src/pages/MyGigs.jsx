import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getAllGigs, updateGig } from '../api/gigAPI';
import { getProposalsForGig, acceptProposal, rejectProposal, negotiateProposal } from '../api/proposalAPI';
import { createOrder, verifyPayment } from '../api/paymentAPI';
import { getAvailability, bookSlot } from '../api/availabilityAPI';
import Navbar from '../components/Navbar';

function MyGigs() {
  const { userInfo } = useSelector((state) => state.auth);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedGig, setExpandedGig] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [proposalsLoading, setProposalsLoading] = useState(false);
  const [viewingAvailabilityFor, setViewingAvailabilityFor] = useState(null);
  const [freelancerSlots, setFreelancerSlots] = useState([]);
  const [negotiateInputs, setNegotiateInputs] = useState({});

  const fetchMyGigs = async () => {
    try {
      const { data } = await getAllGigs();
      const myGigs = data.filter((g) => g.client?._id === userInfo?._id);
      setGigs(myGigs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyGigs();
  }, []);

  const handleViewProposals = async (gigId) => {
    if (expandedGig === gigId) {
      setExpandedGig(null);
      return;
    }
    setExpandedGig(gigId);
    setProposalsLoading(true);
    try {
      const { data } = await getProposalsForGig(gigId);
      setProposals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setProposalsLoading(false);
    }
  };

  const handleAccept = async (proposalId, gigId) => {
    await acceptProposal(proposalId);
    handleViewProposals(gigId);
    handleViewProposals(gigId);
  };

  const handleReject = async (proposalId, gigId) => {
    await rejectProposal(proposalId);
    handleViewProposals(gigId);
    handleViewProposals(gigId);
  };
   const handleNegotiate = async (proposalId, gigId) => {
    const amount = negotiateInputs[proposalId];
    if (!amount) {
      alert('Please enter a counter-offer amount');
      return;
    }
    await negotiateProposal(proposalId, { negotiatedAmount: Number(amount) });
    handleViewProposals(gigId);
    handleViewProposals(gigId);
  };

  const handleMarkCompleted = async (gigId) => {
    try {
      await updateGig(gigId, { status: 'completed' });
      alert('Gig marked as completed! ✅');
      fetchMyGigs();
    } catch (err) {
      console.error(err);
      alert('Failed to mark as completed');
    }
  };

  const handlePayment = async (proposal, gig) => {
    try {
      const { data } = await createOrder({
        gigId: gig._id,
        freelancerId: proposal.freelancer._id,
        amount: proposal.bidAmount,
        milestoneTitle: 'Full payment',
      });

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: 'SkillSphere',
        description: gig.title,
        order_id: data.orderId,
        handler: async function (response) {
          await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            paymentRecordId: data.paymentRecordId,
          });
          alert('Payment successful! 🎉');
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      console.error(err);
      alert('Payment failed to initiate');
    }
  };

  const handleViewAvailability = async (freelancerId) => {
    if (viewingAvailabilityFor === freelancerId) {
      setViewingAvailabilityFor(null);
      return;
    }
    setViewingAvailabilityFor(freelancerId);
    try {
      const { data } = await getAvailability(freelancerId);
      setFreelancerSlots(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookSlot = async (availabilityId, slotId, freelancerId) => {
    try {
      await bookSlot(availabilityId, slotId);
      alert('Slot booked successfully! ✅');
      const { data } = await getAvailability(freelancerId);
      setFreelancerSlots(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto mt-8 px-6">
        <h1 className="text-2xl font-bold mb-6">My Posted Gigs</h1>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : gigs.length === 0 ? (
          <p className="text-gray-500">You haven't posted any gigs yet.</p>
        ) : (
          <div className="space-y-4">
            {gigs.map((gig) => (
              <div key={gig._id} className="bg-white rounded-lg shadow p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{gig.title}</h3>
                    <p className="text-sm text-gray-500">
                      {gig.applicants?.length || 0} applicant(s) · Status: {gig.status}
                    </p>
                  </div>
                  <button
                    onClick={() => handleViewProposals(gig._id)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    {expandedGig === gig._id ? 'Hide Proposals' : 'View Proposals'}
                  </button>
                </div>

                {expandedGig === gig._id && (
                  <div className="mt-4 border-t pt-4 space-y-3">
                    {proposalsLoading ? (
                      <p className="text-sm text-gray-500">Loading proposals...</p>
                    ) : proposals.length === 0 ? (
                      <p className="text-sm text-gray-500">No proposals yet for this gig.</p>
                    ) : (
                      proposals.map((p) => (
                        <div key={p._id} className="bg-gray-50 p-4 rounded">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{p.freelancer?.name}</p>
                              <Link
                                to={`/chat/${p.freelancer?._id}`}
                                className="text-blue-600 hover:text-blue-800"
                                title="Message this freelancer"
                              >
                                💬
                              </Link>
                              <button
                                onClick={() => handleViewAvailability(p.freelancer?._id)}
                                className="text-xs text-purple-600 hover:underline"
                              >
                                📅 Availability
                              </button>
                            </div>
                            <span className="text-xs capitalize bg-gray-200 px-2 py-1 rounded">
                              {p.status}
                            </span>
                          </div>

                          {viewingAvailabilityFor === p.freelancer?._id && (
                            <div className="bg-purple-50 border border-purple-200 rounded p-3 mb-3">
                              {freelancerSlots.length === 0 ? (
                                <p className="text-xs text-gray-500">No availability set by this freelancer yet.</p>
                              ) : (
                                <div className="space-y-2">
                                  {freelancerSlots.map((a) => (
                                    <div key={a._id}>
                                      <p className="text-xs font-medium text-gray-700 mb-1">
                                        {new Date(a.date).toLocaleDateString('en-IN', {
                                          weekday: 'short',
                                          day: 'numeric',
                                          month: 'short',
                                        })}
                                      </p>
                                      <div className="flex flex-wrap gap-1.5">
                                        {a.slots.map((s) => (
                                          <button
                                            key={s._id}
                                            disabled={s.isBooked}
                                            onClick={() => handleBookSlot(a._id, s._id, p.freelancer?._id)}
                                            className={`text-xs px-2 py-1 rounded ${
                                              s.isBooked
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-purple-600 text-white hover:bg-purple-700'
                                            }`}
                                          >
                                            {s.startTime}-{s.endTime} {s.isBooked ? '(Booked)' : ''}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          <p className="text-sm text-gray-600 mb-2">{p.description}</p>
                          <div className="flex gap-4 text-sm text-gray-500 mb-3">
                            <span>Bid: ₹{p.bidAmount}</span>
                            <span>Est. {p.estimatedDays} days</span>
                          </div>
                          {p.status === 'pending' && (
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleAccept(p._id, gig._id)}
                                  className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleReject(p._id, gig._id)}
                                  className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                                >
                                  Reject
                                </button>
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  placeholder="Counter-offer amount"
                                  value={negotiateInputs[p._id] || ''}
                                  onChange={(e) =>
                                    setNegotiateInputs({ ...negotiateInputs, [p._id]: e.target.value })
                                  }
                                  className="border rounded px-2 py-1 text-sm w-40"
                                />
                                <button
                                  onClick={() => handleNegotiate(p._id, gig._id)}
                                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                                >
                                  Send Counter-offer
                                </button>
                              </div>
                            </div>
                          )}

                          {p.status === 'negotiating' && (
                            <p className="text-sm text-blue-600">
                              💬 You offered ₹{p.negotiatedAmount} — waiting for freelancer's response
                            </p>
                          )}

                          {p.status === 'accepted' && gig.status !== 'completed' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handlePayment(p, gig)}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                              >
                                💳 Pay Now (₹{p.bidAmount})
                              </button>
                              <button
                                onClick={() => handleMarkCompleted(gig._id)}
                                className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                              >
                                ✅ Mark as Completed
                              </button>
                            </div>
                          )}

                          {gig.status === 'completed' && (
                            <p className="text-sm text-green-600 font-medium">✅ Gig marked as completed</p>
                          )}
                        </div>
                      ))
                    )}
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

export default MyGigs;