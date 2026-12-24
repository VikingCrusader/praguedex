import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// `userOnly`: signed-in users only; a guest is sent to the login page
// (the leaderboard and explorer profiles, 2026-11-02).
// `showWhileChecking`: the page is shown during the sign-in check and handles
// the wait itself (the Dex, with its card skeletons).
export default function ProtectedRoute({ children, guestOk = false, userOnly = false, showWhileChecking = false }) {
  const { user, guest, loading, continueAsGuest } = useAuth();

  useEffect(() => {
    if (!loading && !user && guestOk && !guest) {
      continueAsGuest();
    }
  }, [loading, user, guestOk, guest]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || (!user && guestOk && !guest)) return showWhileChecking ? children : (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );
  if (!user && (!guest || userOnly)) return <Navigate to="/login" replace />;
  return children;
}
