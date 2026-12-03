import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verifyEmail } from '../api/authAPI';

function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const hasVerified = useRef(false);

  useEffect(() => {
    if (hasVerified.current) return;
    hasVerified.current = true;

    const verify = async () => {
      try {
        const { data } = await verifyEmail(token);
        setStatus('success');
        setMessage(data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white p-8 rounded-lg shadow max-w-md w-full text-center">
        {status === 'verifying' && <p className="text-gray-500">Verifying your email...</p>}
        {status === 'success' && (
          <>
            <p className="text-green-600 text-lg font-medium mb-2">✅ {message}</p>
            <Link to="/login" className="text-blue-600 hover:underline text-sm">
              Go to Login
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-red-600 text-lg font-medium mb-2">❌ {message}</p>
            <Link to="/login" className="text-blue-600 hover:underline text-sm">
              Go to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;