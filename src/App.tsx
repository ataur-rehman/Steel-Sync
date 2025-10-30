import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import VendorDetail from './components/vendor/VendorDetail';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import { useSafeAuth } from './hooks/withAuth';
import { SafeAuthProvider } from './components/auth/AuthErrorBoundary';
import { DatabaseProvider } from './hooks/useDatabase';
import AuthContextErrorHandler from './utils/authErrorHandler';
import { NavigationProvider } from './hooks/useNavigation';
import { settingsService } from './services/settingsService';
import LoadingAnimation from './components/common/LoadingAnimation';
import InitialLoading from './components/common/InitialLoading';
import { useAppPreloader } from './hooks/useAppPreloader';
import AppLayout from './components/layout/AppLayout';
// import Dashboard from './components/dashboard/Dashboard';
import ProductListNoRefresh from './components/products/ProductList';
// TEMPORARY: Commented out unused imports for debugging
// import CustomerList from './components/customers/CustomerList';
import InvoiceForm from './components/billing/InvoiceForm';
import InvoiceList from './components/billing/InvoiceList';
import InvoiceDetailsPage from './components/billing/InvoiceDetailsPage';
// import DailyLedger from './components/reports/DailyLedger';
// import CustomerLedgerViewer from './components/reports/CustomerLedgerViewer';
// import StockReport from './components/reports/StockReport';
// import StockHistory from './components/reports/StockHistory';
// import RootCauseAnalysis from './components/RootCauseAnalysis';
// import StockReceivingListNoRefresh from './components/stock/StockReceivingListNoRefresh';
// import StockReceivingNew from './components/stock/StockReceivingNew';
// import PaymentChannelManagement from './components/payment/PaymentChannelManagementPermanent';
// import DataIntegrityManager from './components/admin/DataIntegrityManager';
// import StaffManagementIntegrated from './components/staff/StaffManagementIntegrated';
// import SimpleFinanceDashboard from './components/finance/SimpleFinanceDashboard';
// import VendorManagement from './components/vendor/VendorManagement';
// import Returns from "./components/returns/Returns";
// import RealTimeEventMonitor from './components/common/RealTimeEventMonitor';
// import DatabaseInitPanel from './components/admin/DatabaseInitPanel';
import toast from 'react-hot-toast';
import './styles/globals.css';
// import StockReceivingDetail from './components/stock/StockReceivingDetail';
// import StockReceivingPayment from "./components/stock/StockReceivingPayment";
// import { Activity } from 'lucide-react'; // TEMPORARILY DISABLED
import './utils/searchRefreshDebugger'; // Auto-initializes in dev mode
// import { ProductionBackupDashboard } from './components/backup/ProductionBackupDashboard';
// import { EmergencyCleanup } from './components/debug/EmergencyCleanup';
// import { RestoreDiagnostic } from './components/debug/RestoreDiagnostic';
// import { SimpleBackupTest } from './components/debug/SimpleBackupTest';
import { useDisableRightClick } from './hooks/useDisableRightClick';
import CustomerList from "./components/customers/CustomerList";

function LoginForm() {
  const { login } = useSafeAuth(); // Use safe auth hook to prevent crashes
  const [username, setUsername] = React.useState('ittehad');
  const [password, setPassword] = React.useState('store!123');
  const [loading, setLoading] = React.useState(false);
  const [companyName, setCompanyName] = React.useState('Ittehad Iron Store');

  // Load company name from settings
  React.useEffect(() => {
    const generalSettings = settingsService.getSettings('general');
    setCompanyName(generalSettings.companyName || 'Ittehad Iron Store');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const success = await login(username, password);
      if (success) {
        toast.success('Login successful! Deep linking system ready.');
      } else {
        toast.error('Invalid credentials');
      }
    } catch (error) {
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 animate-fadeInScale">
      <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full animate-fadeInUp">
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-gradient-to-br from-gray-600 to-gray-800 rounded-2xl flex items-center justify-center mb-6 animate-pulse">
            {/* Steel Bar Logo */}
            <div className="flex space-x-1">
              <div className="w-1.5 h-10 bg-gradient-to-b from-gray-300 to-gray-500 rounded-sm shadow-inner"></div>
              <div className="w-1.5 h-8 bg-gradient-to-b from-gray-400 to-gray-600 rounded-sm shadow-inner mt-1"></div>
              <div className="w-1.5 h-9 bg-gradient-to-b from-gray-300 to-gray-500 rounded-sm shadow-inner"></div>
              <div className="w-1.5 h-7 bg-gradient-to-b from-gray-400 to-gray-600 rounded-sm shadow-inner mt-1.5"></div>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{companyName}</h2>
          <p className="text-gray-600">Complete Business Management with Full Traceability</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Signing in...
              </div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 text-center mb-2">Default Credentials:</p>
          <div className="text-xs text-gray-500 space-y-1">
            <p><strong>Username:</strong> ittehad</p>
            <p><strong>Password:</strong> store!123</p>
          </div>
        </div>


      </div>
    </div>
  );
}

function AppContent() {
  const { user } = useAuth();
  // const [showEventMonitor, setShowEventMonitor] = React.useState(false); // TEMPORARILY DISABLED
  const [showInitialLoading, setShowInitialLoading] = React.useState(true);
  const [showLoginLoadingAnimation, setShowLoginLoadingAnimation] = React.useState(false);
  const [appFullyReady, setAppFullyReady] = React.useState(false);

  // High-performance preloader
  const {
    isPreloading,
    startPreloading,
    isReady: preloadReady
  } = useAppPreloader();

  // Step 1: Show initial loading for exactly 5 seconds
  const handleInitialLoadingComplete = React.useCallback(() => {
    console.log('📱 Initial loading complete - Login page ready');
    setShowInitialLoading(false);
  }, []);

  // Step 2: When user logs in, start preloading and show animation
  React.useEffect(() => {
    if (user && !appFullyReady) {
      console.log('🚀 User logged in - Starting high-performance preloading');
      setShowLoginLoadingAnimation(true);
      startPreloading(); // Start preloading components in background
    }
  }, [user, appFullyReady, startPreloading]);

  // Step 3: When preloading is complete, show main app
  React.useEffect(() => {
    if (preloadReady && user) {
      console.log('✅ Preloading complete - App fully ready');
      setAppFullyReady(true);
      setShowLoginLoadingAnimation(false);
    }
  }, [preloadReady, user]);

  // Handle login animation completion (fallback if preloading is faster than 5s)
  const handleLoginAnimationComplete = React.useCallback(() => {
    if (!appFullyReady) {
      console.log('⏱️ Animation complete but still preloading...');
      // If preloading isn't done, keep showing animation
      return;
    }
    setShowLoginLoadingAnimation(false);
  }, [appFullyReady]);

  // Show event monitor in development mode with Ctrl+Shift+E - TEMPORARILY DISABLED
  // React.useEffect(() => {
  //   const handleKeyDown = (e: KeyboardEvent) => {
  //     if (e.ctrlKey && e.shiftKey && e.key === 'E') {
  //       e.preventDefault();
  //       setShowEventMonitor(true);
  //     }
  //   };

  //   window.addEventListener('keydown', handleKeyDown);
  //   return () => window.removeEventListener('keydown', handleKeyDown);
  // }, []);

  // Show initial loading screen (5 seconds)
  if (showInitialLoading) {
    return (
      <InitialLoading
        onComplete={handleInitialLoadingComplete}
        duration={5000}
      />
    );
  }

  // Skip the intermediate auth loading to prevent glitch
  if (!user) {
    return <LoginForm />;
  }

  // Show loading animation while preloading components
  if (showLoginLoadingAnimation || isPreloading) {
    return (
      <LoadingAnimation
        isVisible={true}
        onAnimationComplete={handleLoginAnimationComplete}
        duration={5000}
      />
    );
  }

  return (
    <>
      <Router key={user?.id || 'no-user'}>
        <NavigationProvider>
          <AppLayout>
            {/* Development tool: Event Monitor Button (only in development) - TEMPORARILY DISABLED */}
            {/* import.meta.env.DEV && (
              <button
                onClick={() => setShowEventMonitor(true)}
                className="fixed bottom-4 right-4 z-40 rounded-full bg-green-600 p-3 text-white shadow-lg hover:bg-green-700 transition-colors"
                title="Real-Time Event Monitor (Ctrl+Shift+E)"
              >
                <Activity className="h-5 w-5" />
              </button>
            ) */}

            <Routes>
              {/* TEMPORARY: All routes disabled except products for debugging */}

              {/* Redirect root to products */}
              <Route path="/" element={<Navigate to="/products" replace />} />
              <Route path="/dashboard" element={<Navigate to="/products" replace />} />

              {/* Products Management - ONLY ACTIVE ROUTES */}
              <Route path="/products" element={<ProductListNoRefresh />} />

              {/* Customers Management */}
              <Route path="/customers" element={<CustomerList />} />

              {/* Billing/Invoicing Routes */}
              <Route path="/billing/new" element={<InvoiceForm />} />
              <Route path="/billing/list" element={<InvoiceList />} />
              <Route path="/billing/invoice/:id" element={<InvoiceDetailsPage />} />

            </Routes>
          </AppLayout>
        </NavigationProvider>
      </Router>

      {/* Real-Time Event Monitor for Development - TEMPORARILY DISABLED */}
      {/* import.meta.env.DEV && (
        <RealTimeEventMonitor
          isOpen={showEventMonitor}
          onClose={() => setShowEventMonitor(false)}
        />
      ) */}
    </>
  );
}

function App() {
  // Install global auth error handler
  React.useEffect(() => {
    AuthContextErrorHandler.install();
  }, []);

  // � Disable right-click context menu and developer tools shortcuts
  useDisableRightClick();

  // �🛡️ GLOBAL SEARCH FIX - Prevents page refreshes on search inputs
  // useGlobalSearchFix(); // TEMPORARILY DISABLED TO DEBUG REFRESH ISSUE

  return (
    <React.Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    }>
      <SafeAuthProvider>
        <DatabaseProvider>
          <AppContent />
        </DatabaseProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#333',
              color: '#fff',
            },
            success: {
              style: {
                background: '#10B981',
                color: '#fff',
              },
              iconTheme: {
                primary: '#fff',
                secondary: '#10B981',
              },
            },
            error: {
              style: {
                background: '#EF4444',
                color: '#fff',
              },
              iconTheme: {
                primary: '#fff',
                secondary: '#EF4444',
              },
            },
          }}
        />
      </SafeAuthProvider>
    </React.Suspense>
  );
}

export default App;