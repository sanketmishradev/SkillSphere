import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { setAvailability, getAvailability, bookSlot } from '../api/availabilityAPI';
import Navbar from '../components/Navbar';

function Availability() {
  const { userInfo } = useSelector((state) => state.auth);
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [myAvailability, setMyAvailability] = useState([]);
  const [message, setMessage] = useState('');

  const fetchMyAvailability = async () => {
    if (!userInfo?._id) return;
    try {
      const { data } = await getAvailability(userInfo._id);
      setMyAvailability(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyAvailability();
  }, [userInfo]);

  const handleAddSlot = () => {
    if (!startTime || !endTime) return;
    setSlots([...slots, { startTime, endTime }]);
    setStartTime('');
    setEndTime('');
  };

  const handleRemoveSlot = (index) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || slots.length === 0) {
      setMessage('Please add a date and at least one slot');
      return;
    }
    try {
      await setAvailability({ date, slots });
      setMessage('Availability set successfully! ✅');
      setDate('');
      setSlots([]);
      fetchMyAvailability();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-2xl mx-auto mt-8 px-6 pb-12">
        <h1 className="text-2xl font-bold mb-6">Manage Your Availability</h1>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4 mb-6">
          {message && <p className="text-sm text-blue-600">{message}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time Slots</label>
            <div className="flex gap-2 mb-2">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="flex-1 border rounded px-3 py-2 text-sm"
              />
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="flex-1 border rounded px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="bg-gray-800 text-white px-4 py-2 rounded text-sm hover:bg-gray-900"
              >
                + Add
              </button>
            </div>

            {slots.length > 0 && (
              <div className="space-y-1">
                {slots.map((s, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded text-sm">
                    <span>{s.startTime} - {s.endTime}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Save Availability
          </button>
        </form>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-bold mb-4">Your Scheduled Availability</h2>
          {myAvailability.length === 0 ? (
            <p className="text-sm text-gray-500">No availability set yet.</p>
          ) : (
            <div className="space-y-3">
              {myAvailability.map((a) => (
                <div key={a._id} className="border rounded p-3">
                  <p className="font-medium text-sm mb-2">
                    {new Date(a.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {a.slots.map((s) => (
                      <span
                        key={s._id}
                        className={`text-xs px-2 py-1 rounded ${
                          s.isBooked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {s.startTime}-{s.endTime} {s.isBooked ? '(Booked)' : '(Available)'}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Availability;