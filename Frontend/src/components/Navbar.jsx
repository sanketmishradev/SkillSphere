import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { logout } from '../redux/slices/authSlice';
import { getMyNotifications, markAllRead } from '../api/notificationAPI';

function Navbar() {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const { data } = await getMyNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, []);

  const handleBellClick = async () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown && unreadCount > 0) {
      await markAllRead();
      fetchNotifications();
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
      <Link to="/dashboard" className="text-xl font-bold text-blue-600">
        SkillSphere
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/gigs" className="text-gray-700 hover:text-blue-600">
          Gigs
        </Link>
        <Link to="/profile" className="text-gray-700 hover:text-blue-600">
          Profile
        </Link>
        {userInfo?.role === 'freelancer' && (
          <Link to="/my-proposals" className="text-gray-700 hover:text-blue-600">
            My Proposals
          </Link>
        )}
            {userInfo?.role === 'freelancer' && (
          <Link to="/analytics" className="text-gray-700 hover:text-blue-600">
            Analytics
          </Link>
        )}
        {userInfo?.role === 'freelancer' && (
          <Link to="/availability" className="text-gray-700 hover:text-blue-600">
            Availability
          </Link>
        )}
        {userInfo?.role === 'client' && (
          <Link to="/my-gigs" className="text-gray-700 hover:text-blue-600">
            My Gigs
          </Link>
        )}
        {userInfo?.role === 'admin' && (
          <Link to="/admin" className="text-gray-700 hover:text-blue-600">
            Admin
          </Link>
        )}

        <div className="relative">
          <button onClick={handleBellClick} className="relative text-gray-600 hover:text-blue-600">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border max-h-80 overflow-y-auto z-50">
              {notifications.length === 0 ? (
                <p className="p-4 text-sm text-gray-500">No notifications</p>
              ) : (
                notifications.map((n) => (
                  <div key={n._id} className={`p-3 border-b text-sm ${!n.isRead ? 'bg-blue-50' : ''}`}>
                    {n.message}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">
            {userInfo?.name} ({userInfo?.role})
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1.5 rounded text-sm hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;