import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllGigs } from '../api/gigAPI';
import Navbar from '../components/Navbar';

function GigsList() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [location, setLocation] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const fetchGigs = async (filters = {}) => {
    setLoading(true);
    try {
      const { data } = await getAllGigs(filters);
      setGigs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGigs();
  }, []);

  const buildFilters = () => {
    const filters = {};
    if (search) filters.search = search;
    if (skill) filters.skill = skill;
    if (location) filters.location = location;
    if (minBudget) filters.minBudget = minBudget;
    if (maxBudget) filters.maxBudget = maxBudget;
    if (status) filters.status = status;
    return filters;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchGigs(buildFilters());
  };

  const handleReset = () => {
    setSearch('');
    setSkill('');
    setLocation('');
    setMinBudget('');
    setMaxBudget('');
    setStatus('');
    fetchGigs();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-5xl mx-auto mt-8 px-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Available Gigs</h1>
          <button
            onClick={() => navigate('/create-gig')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            + Post a Gig
          </button>
        </div>

        {/* Filters Panel */}
        <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <input
              type="text"
              placeholder="Search by title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Skill (e.g. React)"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Min Budget"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max Budget"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900">
              Apply Filters
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
            >
              Reset
            </button>
          </div>
        </form>

        {loading ? (
          <p className="text-gray-500">Loading gigs...</p>
        ) : gigs.length === 0 ? (
          <p className="text-gray-500">No gigs found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gigs.map((gig) => (
              <div
                key={gig._id}
                onClick={() => navigate(`/gigs/${gig._id}`)}
                className="bg-white p-5 rounded-lg shadow hover:shadow-md cursor-pointer transition"
              >
                <h3 className="font-semibold text-lg text-gray-800">{gig.title}</h3>
                <p className="text-sm text-gray-500 mb-2 line-clamp-2">{gig.description}</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {gig.skillsRequired?.map((skill, i) => (
                    <span key={i} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>₹{gig.budget?.min} - ₹{gig.budget?.max}</span>
                  <span className="capitalize bg-gray-100 px-2 py-1 rounded">{gig.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default GigsList;