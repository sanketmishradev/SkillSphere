import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getGigById, applyToGig } from '../api/gigAPI';
import { submitProposal } from '../api/proposalAPI';
import { submitReview } from '../api/reviewAPI';
import { getProgress, updateProgress, addProgressLog } from '../api/progressAPI';
import { createDispute } from '../api/disputeAPI';
import Navbar from '../components/Navbar';

function GigDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyMessage, setApplyMessage] = useState('');
  const [applying, setApplying] = useState(false);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalData, setProposalData] = useState({ description: '', bidAmount: '', estimatedDays: '' });
  const [proposalMessage, setProposalMessage] = useState('');
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [reviewMessage, setReviewMessage] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [progress, setProgress] = useState(null);
  const [percentInput, setPercentInput] = useState(0);
  const [deadlineInput, setDeadlineInput] = useState('');
  const [logNote, setLogNote] = useState('');
  const [logFileUrl, setLogFileUrl] = useState('');
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeMessage, setDisputeMessage] = useState('');

  const fetchGig = async () => {
    try {
      const { data } = await getGigById(id);
      setGig(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGig();
  }, [id]);

  const fetchProgress = async () => {
    try {
      const { data } = await getProgress(id);
      setProgress(data);
      setPercentInput(data.completionPercentage);
      setDeadlineInput(data.deadline ? data.deadline.substring(0, 10) : '');
    } catch (err) {
      setProgress(null);
    }
  };

  useEffect(() => {
    if (gig && (gig.status === 'in-progress' || gig.status === 'completed')) {
      fetchProgress();
    }
  }, [gig]);

  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    try {
      await updateProgress(id, {
        completionPercentage: Number(percentInput),
        deadline: deadlineInput || undefined,
      });
      fetchProgress();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!logNote) return;
    try {
      await addProgressLog(id, { note: logNote, fileUrl: logFileUrl });
      setLogNote('');
      setLogFileUrl('');
      fetchProgress();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleRaiseDispute = async (e) => {
    e.preventDefault();
    try {
      const against =
        userInfo?.role === 'client'
          ? gig.applicants?.find((a) => a.status === 'accepted')?.freelancer?._id
          : gig.client?._id;

      await createDispute({
        gigId: id,
        against,
        reason: disputeReason,
      });
      setDisputeMessage('Dispute raised successfully. Admin will review it soon.');
      setShowDisputeForm(false);
      setDisputeReason('');
    } catch (err) {
      setDisputeMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleApply = async () => {
    setApplying(true);
    setApplyMessage('');
    try {
      await applyToGig(id);
      setApplyMessage('Applied successfully! 🎉');
      fetchGig();
    } catch (err) {
      setApplyMessage(err.response?.data?.message || 'Something went wrong');
    } finally {
      setApplying(false);
    }
  };

  const handleProposalSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitProposal(id, {
        description: proposalData.description,
        bidAmount: Number(proposalData.bidAmount),
        estimatedDays: Number(proposalData.estimatedDays),
      });
      setProposalMessage('Proposal submitted successfully! 🎉');
      setShowProposalForm(false);
    } catch (err) {
      setProposalMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const reviewedUserId =
      userInfo?.role === 'client'
    ? gig.applicants?.find((a) => a.status === 'accepted')?.freelancer?._id
    : gig.client?._id;

      await submitReview({
        gigId: id,
        reviewedUserId,
        rating: Number(reviewData.rating),
        comment: reviewData.comment,
      });
      setReviewMessage('Review submitted successfully! ⭐');
      setShowReviewForm(false);
    } catch (err) {
      setReviewMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  const alreadyApplied = gig?.applicants?.some(
    (a) => a.freelancer?._id === userInfo?._id
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center mt-10 text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!gig) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center mt-10 text-gray-500">Gig not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-3xl mx-auto mt-8 px-6">
        <button
          onClick={() => navigate('/gigs')}
          className="text-blue-600 mb-4 hover:underline text-sm"
        >
          ← Back to Gigs
        </button>

        <div className="bg-white p-8 rounded-lg shadow">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">{gig.title}</h1>
            <span className="capitalize bg-gray-100 px-3 py-1 rounded text-sm">{gig.status}</span>
          </div>

          <p className="text-gray-600 mb-4">{gig.description}</p>

          <div className="flex flex-wrap gap-2 mb-4">
            {gig.skillsRequired?.map((skill, i) => (
              <span key={i} className="bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded">
                {skill}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p className="text-gray-500">Budget</p>
              <p className="font-semibold">₹{gig.budget?.min} - ₹{gig.budget?.max}</p>
            </div>
            <div>
              <p className="text-gray-500">Location</p>
              <p className="font-semibold">{gig.location}</p>
            </div>
            <div>
              <p className="text-gray-500">Category</p>
              <p className="font-semibold">{gig.category}</p>
            </div>
            <div>
              <p className="text-gray-500">Posted by</p>
              <p className="font-semibold">{gig.client?.name}</p>
            </div>
          </div>

          {userInfo?.role === 'freelancer' && (
            <div>
              {alreadyApplied ? (
                <p className="text-green-600 font-medium mb-4">✅ You have already applied to this gig</p>
              ) : (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50 mb-4"
                >
                  {applying ? 'Applying...' : 'Apply to this Gig'}
                </button>
              )}
              {applyMessage && <p className="mt-2 text-sm text-gray-700 mb-4">{applyMessage}</p>}

              {!showProposalForm ? (
                <button
                  onClick={() => setShowProposalForm(true)}
                  className="text-blue-600 hover:underline text-sm"
                >
                  + Submit a detailed proposal
                </button>
              ) : (
                <form onSubmit={handleProposalSubmit} className="mt-4 space-y-3 border-t pt-4">
                  <textarea
                    placeholder="Describe your approach..."
                    value={proposalData.description}
                    onChange={(e) => setProposalData({ ...proposalData, description: e.target.value })}
                    className="w-full border rounded px-3 py-2 text-sm"
                    rows={3}
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      placeholder="Bid Amount (₹)"
                      value={proposalData.bidAmount}
                      onChange={(e) => setProposalData({ ...proposalData, bidAmount: e.target.value })}
                      className="border rounded px-3 py-2 text-sm"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Estimated Days"
                      value={proposalData.estimatedDays}
                      onChange={(e) => setProposalData({ ...proposalData, estimatedDays: e.target.value })}
                      className="border rounded px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700">
                    Submit Proposal
                  </button>
                </form>
              )}
              {proposalMessage && <p className="mt-2 text-sm text-blue-600">{proposalMessage}</p>}
            </div>
          )}

          {userInfo?.role === 'client' && (
            <p className="text-sm text-gray-500">
              {gig.applicants?.length || 0} freelancer(s) have applied to this gig.
            </p>
          )}
                {(gig.status === 'in-progress' || gig.status === 'completed') && (
            <div className="mt-4 border-t pt-4">
              <h2 className="text-lg font-bold mb-3">📊 Project Progress</h2>

              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Completion</span>
                  <span className="font-semibold">{progress?.completionPercentage || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${progress?.completionPercentage || 0}%` }}
                  ></div>
                </div>
                {progress?.deadline && (
                  <p className="text-xs text-gray-500 mt-1">
                    ⏰ Deadline: {new Date(progress.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>

              {userInfo?.role === 'freelancer' && (
                <form onSubmit={handleUpdateProgress} className="flex gap-2 items-end mb-4 bg-gray-50 p-3 rounded">
                  <div className="flex-1">
                    <label className="text-xs text-gray-500 block mb-1">Completion %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={percentInput}
                      onChange={(e) => setPercentInput(e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-gray-500 block mb-1">Deadline</label>
                    <input
                      type="date"
                      value={deadlineInput}
                      onChange={(e) => setDeadlineInput(e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700">
                    Update
                  </button>
                </form>
              )}

              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Progress Logs</h3>
                {progress?.logs?.length > 0 ? (
                  <div className="space-y-2">
                    {[...progress.logs].reverse().map((log, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded text-sm">
                        <p className="text-gray-700">{log.note}</p>
                        {log.fileUrl && (
                          <a href={log.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-xs hover:underline">
                            📎 View attachment
                          </a>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No logs yet.</p>
                )}
              </div>

              {userInfo?.role === 'freelancer' && (
                <form onSubmit={handleAddLog} className="space-y-2">
                  <textarea
                    placeholder="Add a progress update..."
                    value={logNote}
                    onChange={(e) => setLogNote(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    rows={2}
                  />
                  <input
                    type="text"
                    placeholder="File URL (optional)"
                    value={logFileUrl}
                    onChange={(e) => setLogFileUrl(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                  />
                  <button type="submit" className="bg-gray-800 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-900">
                    Add Log
                  </button>
                </form>
              )}
            </div>
          )}
          {gig.status === 'completed' &&  (
            <div className="mt-4 border-t pt-4">
              {!showReviewForm ? (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="text-yellow-600 hover:underline text-sm"
                >
                  ⭐ Leave a review
                </button>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Rating</label>
                    <select
                      value={reviewData.rating}
                      onChange={(e) => setReviewData({ ...reviewData, rating: e.target.value })}
                      className="w-full border rounded px-3 py-2 text-sm mt-1"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
                      <option value={4}>⭐⭐⭐⭐ (4)</option>
                      <option value={3}>⭐⭐⭐ (3)</option>
                      <option value={2}>⭐⭐ (2)</option>
                      <option value={1}>⭐ (1)</option>
                    </select>
                  </div>
                  <textarea
                    placeholder="Write your review..."
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    className="w-full border rounded px-3 py-2 text-sm"
                    rows={3}
                    required
                  />
                  <button type="submit" className="bg-yellow-500 text-white px-4 py-2 rounded text-sm hover:bg-yellow-600">
                    Submit Review
                  </button>
                </form>
              )}
              {reviewMessage && <p className="mt-2 text-sm text-blue-600">{reviewMessage}</p>}
            </div>
          )}

          {(gig.status === 'in-progress' || gig.status === 'completed') && (
            <div className="mt-4 border-t pt-4">
              {!showDisputeForm ? (
                <button
                  onClick={() => setShowDisputeForm(true)}
                  className="text-red-500 hover:underline text-sm"
                >
                  ⚠️ Raise a dispute
                </button>
              ) : (
                <form onSubmit={handleRaiseDispute} className="space-y-3">
                  <textarea
                    placeholder="Describe the issue..."
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    rows={3}
                    required
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700">
                      Submit Dispute
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDisputeForm(false)}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              {disputeMessage && <p className="mt-2 text-sm text-blue-600">{disputeMessage}</p>}
            </div>
          )}

          {gig.client?._id !== userInfo?._id && (
            <Link
              to={`/chat/${gig.client?._id}`}
              className="inline-block mt-4 text-blue-600 hover:underline text-sm"
            >
              💬 Message about this gig
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default GigDetail;