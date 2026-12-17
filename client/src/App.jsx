import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import MobileStatusBar from './components/MobileStatusBar';
import DesktopNavbar from './components/DesktopNavbar';
import DesktopFooter from './components/DesktopFooter';
import BottomNav from './components/BottomNav';
import FranchiseBottomNav from './components/FranchiseBottomNav';
import BusinessBottomNav from './components/BusinessBottomNav';
import AdminBottomNav from './components/AdminBottomNav';
import SplashScreenOverlay from './components/SplashScreenOverlay';
import ToastContainer from './components/ToastContainer';
import DownloadAppModal from './components/DownloadAppModal';
import ErrorBoundary from './components/ErrorBoundary';

// Core Pages
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import OffersPage from './pages/OffersPage';
import OfferDetailsPage from './pages/OfferDetailsPage';
const MapPage = lazy(() => import('./pages/MapPage'));
import ProfilePage from './pages/ProfilePage';
import SubscribePage from './pages/SubscribePage';

// Admin Master Command Hub (lazy-loaded so initial load stays fast)
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AdminCustomersPage = lazy(() => import('./pages/AdminCustomersPage'));
const AdminMerchantsPage = lazy(() => import('./pages/AdminMerchantsPage'));
const AdminFranchisesPage = lazy(() => import('./pages/AdminFranchisesPage'));
const AdminFinancePage = lazy(() => import('./pages/AdminFinancePage'));
const AdminPaymentsPage = lazy(() => import('./pages/AdminPaymentsPage'));
const AdminShopRequestsPage = lazy(() => import('./pages/AdminShopRequestsPage'));
const AdminFranchiseRequestsPage = lazy(() => import('./pages/AdminFranchiseRequestsPage'));
const AdminOfferRequestsPage = lazy(() => import('./pages/AdminOfferRequestsPage'));
const AdminNotificationsPage = lazy(() => import('./pages/AdminNotificationsPage'));

// Business Merchant Portal & Sub-Pages
const BusinessPanelPage = lazy(() => import('./pages/BusinessPanelPage'));
const BusinessPostOfferPage = lazy(() => import('./pages/BusinessPostOfferPage'));
const BusinessAnalyticsPage = lazy(() => import('./pages/BusinessAnalyticsPage'));
const BusinessProfilePage = lazy(() => import('./pages/BusinessProfilePage'));

// Franchise Portal & Dedicated Sub-Pages
const FranchisePanelPage = lazy(() => import('./pages/FranchisePanelPage'));
const FranchiseRegisterBusinessPage = lazy(() => import('./pages/FranchiseRegisterBusinessPage'));
const FranchiseManageOffersPage = lazy(() => import('./pages/FranchiseManageOffersPage'));
const EarningsPage = lazy(() => import('./pages/EarningsPage'));
const FranchiseReportsPage = lazy(() => import('./pages/FranchiseReportsPage'));
const FranchiseProfilePage = lazy(() => import('./pages/FranchiseProfilePage'));

// Profile Sub-Pages
import MyOffersPage from './pages/MyOffersPage';
import SavedOffersPage from './pages/SavedOffersPage';
import NotificationsPage from './pages/NotificationsPage';
import ChangeAreaPage from './pages/ChangeAreaPage';
import HelpSupportPage from './pages/HelpSupportPage';
import AboutUsPage from './pages/AboutUsPage';
import BecomeBusinessPage from './pages/BecomeBusinessPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import DeleteAccountPage from './pages/DeleteAccountPage';

function ProtectedRoute({ children, allowedRoles, requireBusinessPaid = false, requireFranchiseApproved = false }) {
  const { isAuthenticated, user, businessPaid, franchiseApproved, showToast } = useApp();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (location.pathname.startsWith('/admin')) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/home" replace />;
  }

  // If user is a Business owner and hasn't paid, lock sub-pages and redirect to business dashboard for payment
  if (requireBusinessPaid && user?.role === 'Business' && !businessPaid) {
    return <Navigate to="/business" replace />;
  }

  // If user is an Area Franchise and hasn't been approved by Admin yet, lock sub-pages and show approval status
  const isFranchiseUnlocked = franchiseApproved || user?.status === 'Active' || user?.isApprovedFranchise || user?.plan?.includes('Active') || localStorage.getItem('offers_now_franchise_approved') === 'true';
  if (requireFranchiseApproved && user?.role === 'Area Franchise' && !isFranchiseUnlocked) {
    return <Navigate to="/franchise" replace />;
  }

  return children;
}

function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { deviceFrame, isAuthenticated } = useApp();

  // Configure Capacitor native WebView status bar & Android hardware back button
  useEffect(() => {
    const cap = window.Capacitor;
    if (!cap?.isNativePlatform?.()) return;

    document.documentElement.classList.add('capacitor-app');

    const statusBar = cap.Plugins?.StatusBar;
    if (statusBar) {
      statusBar.setOverlaysWebView?.({ overlay: false }).catch(() => {});
      statusBar.setBackgroundColor?.({ color: '#0c0c0e' }).catch(() => {});
      statusBar.setStyle?.({ style: 'DARK' }).catch(() => {});
    }

    const capApp = cap.Plugins?.App;
    let backListenerPromise;
    if (capApp?.addListener) {
      backListenerPromise = capApp.addListener('backButton', () => {
        const rootRoutes = ['/home', '/login', '/'];
        if (rootRoutes.includes(window.location.pathname)) {
          capApp.exitApp?.();
        } else {
          navigate(-1);
        }
      });
    }

    return () => {
      backListenerPromise?.then?.((handle) => handle?.remove?.()).catch(() => {});
    };
  }, [navigate]);

  // Hide fixed bottom navbar while typing on mobile/Capacitor so it never floats over the keyboard
  useEffect(() => {
    let blurTimer;
    const isInputEl = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };
    const handleFocusIn = (e) => {
      if (isInputEl(e.target)) {
        clearTimeout(blurTimer);
        document.documentElement.classList.add('keyboard-open');
      }
    };
    const handleFocusOut = () => {
      clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (!isInputEl(document.activeElement)) {
          document.documentElement.classList.remove('keyboard-open');
        }
      }, 120);
    };
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      clearTimeout(blurTimer);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      document.documentElement.classList.remove('keyboard-open');
    };
  }, []);

  // Show entry splash screen overlay on first website visit
  const [showEntrySplash, setShowEntrySplash] = useState(() => {
    const hasSeenSplash = sessionStorage.getItem('offers_now_splash_seen');
    return !hasSeenSplash;
  });

  const handleSplashFinish = () => {
    sessionStorage.setItem('offers_now_splash_seen', 'true');
    setShowEntrySplash(false);
  };

  // Bottom Navigation Determination
  const isAdminSection = location.pathname.startsWith('/admin');
  const isFranchiseSection = location.pathname.startsWith('/franchise');
  const isBusinessSection = location.pathname.startsWith('/business');
  const isConsumerSection = ['/home', '/offers', '/map', '/profile', '/switch-to-business'].includes(location.pathname) || location.pathname.startsWith('/offers/') || location.pathname.startsWith('/profile/');
  
  const isSplashRoute = location.pathname === '/';
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div className="app-wrapper">
      {/* Luxury Golden Toast Notification Container */}
      <ToastContainer />

      {/* Website "Download Our App" Modal Popup */}
      <DownloadAppModal />

      {/* Desktop Wide Navigation Bar (Shown only on >= 1024px screens) */}
      {!isSplashRoute && <DesktopNavbar />}

      {/* Dynamic Splash Screen on Website Entry */}
      {showEntrySplash && (
        <SplashScreenOverlay onFinished={handleSplashFinish} duration={1200} />
      )}

      {/* Main Viewport Container */}
      <div className={`phone-viewport-container ${deviceFrame ? 'framed-mode' : ''}`}>
        {!isSplashRoute && <MobileStatusBar />}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'static' }}>
          <ErrorBoundary>
          <Suspense fallback={<div style={{ padding: '48px 20px', textAlign: 'center', color: '#ffd700', fontWeight: '800' }}>Loading...</div>}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
            <Route path="/delete-account" element={<DeleteAccountPage />} />

            {/* Mandatory Protected Routes */}
            <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/offers" element={<ProtectedRoute><OffersPage /></ProtectedRoute>} />
            <Route path="/offers/:id" element={<ProtectedRoute><OfferDetailsPage /></ProtectedRoute>} />
            <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
            <Route path="/switch-to-business" element={<ProtectedRoute><BecomeBusinessPage /></ProtectedRoute>} />
            <Route path="/subscribe" element={<ProtectedRoute><SubscribePage /></ProtectedRoute>} />

            {/* Admin Command Center */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['Admin']}><AdminCustomersPage /></ProtectedRoute>} />
            <Route path="/admin/merchants" element={<ProtectedRoute allowedRoles={['Admin']}><AdminMerchantsPage /></ProtectedRoute>} />
            <Route path="/admin/franchises" element={<ProtectedRoute allowedRoles={['Admin']}><AdminFranchisesPage /></ProtectedRoute>} />
            <Route path="/admin/finance" element={<ProtectedRoute allowedRoles={['Admin']}><AdminFinancePage /></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={['Admin']}><AdminPaymentsPage /></ProtectedRoute>} />
            <Route path="/admin/shop-requests" element={<ProtectedRoute allowedRoles={['Admin']}><AdminShopRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/franchise-requests" element={<ProtectedRoute allowedRoles={['Admin']}><AdminFranchiseRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/offer-requests" element={<ProtectedRoute allowedRoles={['Admin']}><AdminOfferRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={['Admin']}><AdminNotificationsPage /></ProtectedRoute>} />

            {/* Business Merchant Portal & Sub-Pages */}
            <Route path="/business" element={<ProtectedRoute allowedRoles={['Business', 'Admin']}><BusinessPanelPage /></ProtectedRoute>} />
            <Route path="/business/post-offer" element={<ProtectedRoute allowedRoles={['Business', 'Admin']} requireBusinessPaid={true}><BusinessPostOfferPage /></ProtectedRoute>} />
            <Route path="/business/analytics" element={<ProtectedRoute allowedRoles={['Business', 'Admin']} requireBusinessPaid={true}><BusinessAnalyticsPage /></ProtectedRoute>} />
            <Route path="/business/my-offers" element={<ProtectedRoute allowedRoles={['Business', 'Admin']} requireBusinessPaid={true}><OffersPage /></ProtectedRoute>} />
            <Route path="/business/profile" element={<ProtectedRoute allowedRoles={['Business', 'Admin']}><BusinessProfilePage /></ProtectedRoute>} />

            {/* Franchise Portal & Dedicated Sub-Pages */}
            <Route path="/franchise" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']}><FranchisePanelPage /></ProtectedRoute>} />
            <Route path="/franchise/register-business" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']} requireFranchiseApproved={true}><FranchiseRegisterBusinessPage /></ProtectedRoute>} />
            <Route path="/franchise/manage-offers" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']} requireFranchiseApproved={true}><FranchiseManageOffersPage /></ProtectedRoute>} />
            <Route path="/franchise/earnings" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']} requireFranchiseApproved={true}><EarningsPage /></ProtectedRoute>} />
            <Route path="/franchise/reports" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']} requireFranchiseApproved={true}><FranchiseReportsPage /></ProtectedRoute>} />
            <Route path="/franchise/profile" element={<ProtectedRoute allowedRoles={['Area Franchise', 'Admin']}><FranchiseProfilePage /></ProtectedRoute>} />

            {/* Customer Profile & Sub-Pages */}
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/my-offers" element={<ProtectedRoute><MyOffersPage /></ProtectedRoute>} />
            <Route path="/profile/saved-offers" element={<ProtectedRoute><SavedOffersPage /></ProtectedRoute>} />
            <Route path="/profile/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/profile/change-area" element={<ProtectedRoute><ChangeAreaPage /></ProtectedRoute>} />
            <Route path="/profile/help" element={<ProtectedRoute><HelpSupportPage /></ProtectedRoute>} />
            <Route path="/profile/about" element={<ProtectedRoute><AboutUsPage /></ProtectedRoute>} />
            <Route path="/profile/become-business" element={<ProtectedRoute><BecomeBusinessPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </main>

        {/* Dedicated Bottom Navigations based on Portal (shown only when authenticated and not on splash/auth) */}
        {isAuthenticated && !isAuthRoute && (
          <>
            {isAdminSection && <AdminBottomNav />}
            {isFranchiseSection && <FranchiseBottomNav />}
            {isBusinessSection && <BusinessBottomNav />}
            {isConsumerSection && <BottomNav />}
          </>
        )}
      </div>

      {/* Desktop Luxury Footer (Shown only on >= 1024px screens) */}
      {!isSplashRoute && !isAuthRoute && <DesktopFooter />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}
