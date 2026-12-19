import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { MotionConfig } from 'framer-motion'
import { usePrefs } from '@/lib/prefs'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';

import Login from '@/pages/Login';

import AppLayout from '@/components/layout/AppLayout';

// Each page is its own chunk, so opening the app doesn't download every screen (and the charts)
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Workouts = lazy(() => import('@/pages/Workouts'));
const Income = lazy(() => import('@/pages/Income'));
const Nutrition = lazy(() => import('@/pages/Nutrition'));
const Shopping = lazy(() => import('@/pages/Shopping'));
const ShortcutSetup = lazy(() => import('@/pages/ShortcutSetup'));
const DesignChoice = lazy(() => import('@/pages/DesignChoice'));
const WidgetSetup = lazy(() => import('@/pages/WidgetSetup'));
const Settings = lazy(() => import('@/pages/Settings'));
const DemoEntry = lazy(() => import('@/pages/DemoEntry'));

const FullScreenSpinner = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
  </div>
);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return <FullScreenSpinner />;
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Suspense fallback={<FullScreenSpinner />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/demo" element={<DemoEntry />} />
        {/* Public: design picker (no private data), shareable by link */}
        <Route path="/design" element={<div className="min-h-screen bg-background"><div className="max-w-lg mx-auto px-4 py-6"><DesignChoice /></div></div>} />
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/income" element={<Income />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/shopping" element={<Shopping />} />
            <Route path="/shortcut-setup" element={<ShortcutSetup />} />
            <Route path="/widget" element={<WidgetSetup />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};

function App() {
  const prefs = usePrefs();
  return (
    <MotionConfig reducedMotion={prefs.motion === "off" ? "always" : "user"}>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
    </MotionConfig>
  )
}

export default App