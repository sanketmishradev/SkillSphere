import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GigsList from './pages/GigsList';
import GigDetail from './pages/GigDetail';
import ProtectedRoute from './components/ProtectedRoute';
import CreateGig from './pages/CreateGig';
import Profile from './pages/Profile';
import MyGigs from './pages/MyGigs';
import MyProposals from './pages/MyProposals';
import Chat from './pages/Chat';
import AdminDashboard from './pages/AdminDashboard';
import FreelancerAnalytics from './pages/FreelancerAnalytics';
import Availability from './pages/Availability';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gigs"
        element={
          <ProtectedRoute>
            <GigsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gigs/:id"
        element={
          <ProtectedRoute>
            <GigDetail />
          </ProtectedRoute>
        }
      />
 <Route
  path="/create-gig"
  element={
    <ProtectedRoute>
      <CreateGig />
    </ProtectedRoute>
  }
/>
    <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
 <Route
  path="/my-gigs"
  element={
    <ProtectedRoute>
      <MyGigs />
    </ProtectedRoute>
  }
/>
  <Route
  path="/my-proposals"
  element={
    <ProtectedRoute>
      <MyProposals />
    </ProtectedRoute>
  }
/>
   <Route
  path="/chat/:userId"
  element={
    <ProtectedRoute>
      <Chat />
    </ProtectedRoute>
  }
/>
   <Route
  path="/admin"
  element={
    <ProtectedRoute>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
    <Route
  path="/analytics"
  element={
    <ProtectedRoute>
      <FreelancerAnalytics />
    </ProtectedRoute>
  }

  
/>
   <Route
  path="/availability"
  element={
    <ProtectedRoute>
      <Availability />
    </ProtectedRoute>
  }
/>
    </Routes>
  );
}

export default App;