import { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import PreferenceSync from './components/shared/PreferenceSync';
import Navbar from './components/shared/Navbar';
import BottomNav, { AppTopBar } from './components/shared/BottomNav';
import { PWA_LAYOUT } from './utils/appMode';
import ProtectedRoute from './components/shared/ProtectedRoute';
import NotificationOptIn from './components/shared/NotificationOptIn';
import InstallPrompt from './components/shared/InstallPrompt';
import { isHandheld, isInstallPromptPending, isStandalone } from './utils/installPrompt';
import ProximityToast from './components/shared/ProximityToast';
import LevelUpModal from './components/shared/LevelUpModal';
import AchievementUnlocked from './components/achievements/AchievementUnlocked';
import PackUnlocked from './components/packs/PackUnlocked';
import CheckInReward from './components/shared/CheckInReward';
import { useProximityDetection } from './hooks/useProximityDetection';
import { useNotificationPermission } from './hooks/useNotificationPermission';
import { useLocationConsent } from './hooks/useLocationConsent';
import LocationConsentDialog from './components/shared/LocationConsentDialog';
import LocationConsentSync from './components/shared/LocationConsentSync';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ExplorePage from './pages/ExplorePage';
import MorePage from './pages/MorePage';
import PageTurn from './components/shared/PageTurn';
import { lazyPage } from './utils/lazyPage';

// Split off the main bundle (utils/lazyPage.js).
const MapPage = lazyPage('/map', () => import('./pages/MapPage'));
const DashboardPage = lazyPage('/dashboard', () => import('./pages/DashboardPage'));
const GuidePage = lazyPage('/guide', () => import('./pages/GuidePage'));
const TreasureHuntPage = lazyPage('/treasure-hunt', () => import('./pages/TreasureHuntPage'));
const LeaderboardPage = lazyPage('/leaderboard', () => import('./pages/LeaderboardPage'));
const AchievementsPage = lazyPage('/achievements', () => import('./pages/AchievementsPage'));
const ExplorerPage = lazyPage('/explorer', () => import('./pages/ExplorerPage'));
const HistoryPage = lazyPage('/history', () => import('./pages/HistoryPage'));
const PrivacyPage = lazyPage('/privacy', () => import('./pages/PrivacyPage'));

const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function ProximityDetector() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showPrompt, request, dismiss: dismissOptIn } = useNotificationPermission();
  const [nearbyLoc, setNearbyLoc] = useState(null);
  // No position is read until the user has agreed (LocationConsentDialog).
  const { consent } = useLocationConsent();
  const locationAllowed = consent?.granted === true;
  // The home-screen card after signing up waits for the location question and
  // the alerts opt-in, so it never stacks on them (utils/installPrompt.js).
  const [installPending, setInstallPending] = useState(isInstallPromptPending);
  useEffect(() => { if (user) setInstallPending(isInstallPromptPending()); }, [user]);

  useProximityDetection(!!user && locationAllowed, { onNearby: isMobile ? undefined : setNearbyLoc });

  useEffect(() => {
    if (!navigator.serviceWorker) return;
    const handler = (event) => {
      if (event.data?.type === 'NOTIFICATION_CHECKIN' && event.data.slug) {
        navigate('/explore', { state: { openSlug: event.data.slug, autoCheckIn: true } });
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, [navigate]);

  if (!user) return null;

  if (nearbyLoc) {
    return <ProximityToast location={nearbyLoc} onDismiss={() => setNearbyLoc(null)} />;
  }

  if (showPrompt) return <NotificationOptIn onEnable={request} onDismiss={dismissOptIn} />;

  return installPending && consent && isHandheld() && !isStandalone()
    ? <InstallPrompt onDone={() => setInstallPending(false)} />
    : null;
}

export default function App() {
  // The app is on the page: the grey shell in index.html gives way to it.
  useEffect(() => { window.hideBootShell?.(); }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
        <ThemeProvider>
          <PreferenceSync />
          <LocationConsentSync />
          <LocationConsentDialog />
          {/* The installed app on a phone: the wordmark on top, a tab bar at the bottom (utils/appMode.js). */}
          {PWA_LAYOUT ? <AppTopBar /> : <Navbar />}
          <ProximityDetector />
          <LevelUpModal />
          <AchievementUnlocked />
          <PackUnlocked />
          <CheckInReward />
          <PageTurn>
          {/* A split-off page that isn't there yet (utils/lazyPage.js) leaves its page blank for a moment. */}
          <Suspense fallback={null}>
          <Routes>
            <Route path="/"          element={<Navigate to="/explore" replace />} />
            <Route path="/login"     element={<LoginPage />} />
            <Route path="/register"  element={<RegisterPage />} />
            <Route path="/explore"   element={<ProtectedRoute guestOk showWhileChecking><ExplorePage /></ProtectedRoute>} />
            <Route path="/map"       element={<ProtectedRoute guestOk><MapPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute guestOk><DashboardPage /></ProtectedRoute>} />
            <Route path="/guide"     element={<ProtectedRoute guestOk><GuidePage /></ProtectedRoute>} />
            <Route path="/treasure-hunt" element={<ProtectedRoute guestOk><TreasureHuntPage /></ProtectedRoute>} />
            <Route path="/achievements" element={<ProtectedRoute guestOk><AchievementsPage /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute userOnly><LeaderboardPage /></ProtectedRoute>} />
            <Route path="/explorer/:username" element={<ProtectedRoute userOnly><ExplorerPage /></ProtectedRoute>} />
            {/* The page was "/random-draw" while it also offered an open draw. */}
            <Route path="/random-draw" element={<Navigate to="/treasure-hunt" replace />} />
            <Route path="/history"   element={<ProtectedRoute guestOk><HistoryPage /></ProtectedRoute>} />
            <Route path="/privacy"   element={<PrivacyPage />} />
            <Route path="/more"      element={<ProtectedRoute guestOk><MorePage /></ProtectedRoute>} />
            <Route path="*"          element={<Navigate to="/explore" replace />} />
          </Routes>
          </Suspense>
          </PageTurn>
          {PWA_LAYOUT && <BottomNav />}
        </ThemeProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
