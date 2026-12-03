import { useState, useEffect } from 'react';
import { createOrUpdateProfile, getMyProfile, uploadFile } from '../api/profileAPI';
import { deleteAccount } from '../api/authAPI';
import { logout } from '../redux/slices/authSlice';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getReviewsForUser } from '../api/reviewAPI';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';

function Profile() {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bio: '',
    skillsInput: '',
    hourlyRate: '',
    location: '',
  });
  const [portfolio, setPortfolio] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [resumeUrl, setResumeUrl] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingPortfolioImg, setUploadingPortfolioImg] = useState(false);
  const [uploadingCertFile, setUploadingCertFile] = useState(false);

  const [newPortfolioItem, setNewPortfolioItem] = useState({ title: '', imageUrl: '', link: '' });
  const [newCert, setNewCert] = useState({ title: '', issuedBy: '', year: '', fileUrl: '' });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const fetchProfile = async () => {
    try {
      const { data } = await getMyProfile();
      setFormData({
        bio: data.bio || '',
        skillsInput: data.skills?.map((s) => s.name).join(', ') || '',
        hourlyRate: data.hourlyRate || '',
        location: data.location || '',
      });
      setPortfolio(data.portfolio || []);
      setCertifications(data.certifications || []);
      setResumeUrl(data.resumeUrl || '');
    } catch (err) {
      // No profile yet, that's fine
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await getReviewsForUser(userInfo._id);
        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      } catch (err) {
        console.error(err);
      }
    };
    if (userInfo?._id) fetchReviews();
  }, [userInfo]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);
      setResumeUrl(data.fileUrl);
    } catch (err) {
      alert('Resume upload failed');
    } finally {
      setUploadingResume(false);
    }
  };

  const handlePortfolioImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPortfolioImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);
      setNewPortfolioItem({ ...newPortfolioItem, imageUrl: data.fileUrl });
    } catch (err) {
      alert('Image upload failed');
    } finally {
      setUploadingPortfolioImg(false);
    }
  };

  const handleCertFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingCertFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);
      setNewCert({ ...newCert, fileUrl: data.fileUrl });
    } catch (err) {
      alert('Certificate upload failed');
    } finally {
      setUploadingCertFile(false);
    }
  };

  const handleAddPortfolioItem = () => {
    if (!newPortfolioItem.title) return;
    setPortfolio([...portfolio, newPortfolioItem]);
    setNewPortfolioItem({ title: '', imageUrl: '', link: '' });
  };

  const handleRemovePortfolioItem = (index) => {
    setPortfolio(portfolio.filter((_, i) => i !== index));
  };

  const handleAddCert = () => {
    if (!newCert.title) return;
    setCertifications([...certifications, { ...newCert, year: Number(newCert.year) }]);
    setNewCert({ title: '', issuedBy: '', year: '', fileUrl: '' });
  };

  const handleRemoveCert = (index) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const skills = formData.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, proficiency: 'Intermediate' }));

      await createOrUpdateProfile({
        bio: formData.bio,
        skills,
        hourlyRate: Number(formData.hourlyRate) || 0,
        location: formData.location,
        portfolio,
        certifications,
        resumeUrl,
      });

      setMessage('Profile saved successfully! ✅');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your account? This cannot be undone.'
    );
    if (!confirmed) return;

    try {
      await deleteAccount();
      alert('Your account has been deleted.');
      dispatch(logout());
      navigate('/login');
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

      <div className="max-w-2xl mx-auto mt-8 px-6 pb-12">
        <h1 className="text-2xl font-bold mb-6">Your Profile</h1>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
          {message && <p className="text-sm text-blue-600">{message}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tell clients about yourself..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              name="skillsInput"
              value={formData.skillsInput}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. React, Node.js, MongoDB"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hourly Rate (₹)</label>
            <input
              type="number"
              name="hourlyRate"
              value={formData.hourlyRate}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Resume Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resume</label>
            {resumeUrl && (
              <a href={resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-2">
                📄 View current resume
              </a>
            )}
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="text-sm" />
            {uploadingResume && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Portfolio Section */}
        <div className="bg-white p-6 rounded-lg shadow mt-6">
          <h2 className="text-xl font-bold mb-4">Portfolio</h2>

          {portfolio.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              {portfolio.map((item, i) => (
                <div key={i} className="border rounded p-3 relative">
                  <button
                    onClick={() => handleRemovePortfolioItem(i)}
                    className="absolute top-1 right-1 text-red-500 text-xs hover:text-red-700"
                  >
                    ✕
                  </button>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="w-full h-24 object-cover rounded mb-2" />
                  )}
                  <p className="text-sm font-medium">{item.title}</p>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                      View project
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="border-t pt-4 space-y-2">
            <input
              type="text"
              placeholder="Project title"
              value={newPortfolioItem.title}
              onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, title: e.target.value })}
              className="w-full border rounded px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Project link (optional)"
              value={newPortfolioItem.link}
              onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, link: e.target.value })}
              className="w-full border rounded px-3 py-2 text-sm"
            />
            <input type="file" accept="image/*" onChange={handlePortfolioImageUpload} className="text-sm" />
            {uploadingPortfolioImg && <p className="text-xs text-gray-500">Uploading image...</p>}
            <button
              type="button"
              onClick={handleAddPortfolioItem}
              className="bg-gray-800 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-900"
            >
              + Add to Portfolio
            </button>
          </div>
        </div>

        {/* Certifications Section */}
        <div className="bg-white p-6 rounded-lg shadow mt-6">
          <h2 className="text-xl font-bold mb-4">Certifications</h2>

          {certifications.length > 0 && (
            <div className="space-y-2 mb-4">
              {certifications.map((cert, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <div>
                    <p className="text-sm font-medium">{cert.title}</p>
                    <p className="text-xs text-gray-500">{cert.issuedBy} · {cert.year}</p>
                    {cert.fileUrl && (
                      <a href={cert.fileUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                        📎 View certificate
                      </a>
                    )}
                  </div>
                  <button onClick={() => handleRemoveCert(i)} className="text-red-500 text-xs hover:text-red-700">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="border-t pt-4 grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Certification title"
              value={newCert.title}
              onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
              className="border rounded px-2 py-1.5 text-sm col-span-3 md:col-span-1"
            />
            <input
              type="text"
              placeholder="Issued by"
              value={newCert.issuedBy}
              onChange={(e) => setNewCert({ ...newCert, issuedBy: e.target.value })}
              className="border rounded px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Year"
              value={newCert.year}
              onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
              className="border rounded px-2 py-1.5 text-sm"
            />
          </div>
          <div className="mt-2">
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleCertFileUpload} className="text-sm" />
            {uploadingCertFile && <p className="text-xs text-gray-500 mt-1">Uploading certificate...</p>}
            {newCert.fileUrl && <p className="text-xs text-green-600 mt-1">✅ Certificate attached</p>}
          </div>
          <button
            type="button"
            onClick={handleAddCert}
            className="bg-gray-800 text-white px-4 py-1.5 rounded text-sm mt-2 hover:bg-gray-900"
          >
            + Add Certification
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Reviews</h2>
            {totalReviews > 0 && (
              <span className="text-sm text-gray-600">
                ⭐ {averageRating} ({totalReviews} review{totalReviews > 1 ? 's' : ''})
              </span>
            )}
          </div>

          {reviews.length === 0 ? (
            <p className="text-gray-500 text-sm">No reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="border-b pb-3 last:border-b-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{r.reviewer?.name}</p>
                    <span className="text-yellow-500 text-sm">{'⭐'.repeat(r.rating)}</span>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow mt-6 border border-red-200">
          <h2 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h2>
          <p className="text-sm text-gray-500 mb-3">
            Deleting your account is permanent and cannot be undone.
          </p>
          <button
            onClick={handleDeleteAccount}
            className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700"
          >
            Delete My Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;