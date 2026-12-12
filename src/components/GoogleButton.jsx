import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext.jsx';

export default function GoogleButton() {
  const { googleSignIn } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  // Hide the button until a Client ID is configured
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;

  return (
    <div className="google-wrap">
      <div className="divider"><span>or</span></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="google-btn">
        <GoogleLogin
          text="continue_with"
          shape="rectangular"
          onSuccess={async (res) => {
            try {
              await googleSignIn(res.credential);
              navigate('/dashboard');
            } catch (e) {
              setError(e.message);
            }
          }}
          onError={() => setError('Google sign-in failed. Please try again.')}
        />
      </div>
    </div>
  );
}