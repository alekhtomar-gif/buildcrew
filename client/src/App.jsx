import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ServerWakeBanner from './components/ServerWakeBanner';
import ProtectedRoute from './components/ProtectedRoute';
import ExplorePage from './pages/ExplorePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreateProjectPage from './pages/CreateProjectPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import DashboardPage from './pages/DashboardPage';

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <ExplorePage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <RegisterPage />
            </PageTransition>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <PageTransition>
              <ProjectDetailPage />
            </PageTransition>
          }
        />
        <Route
          path="/create"
          element={
            <ProtectedRoute>
              <PageTransition>
                <CreateProjectPage />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <PageTransition>
                <DashboardPage />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
          {/* Drifting Ambient Gradient Mesh / Radial Spotlights */}
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div className="animate-float-slow absolute -top-32 left-1/4 h-[30rem] w-[30rem] rounded-full bg-indigo-600/15 blur-[120px]" />
            <div className="animate-float-reverse absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-[120px]" />
            <div className="animate-float-slow absolute -bottom-32 left-1/3 h-[26rem] w-[26rem] rounded-full bg-indigo-500/10 blur-[120px]" />
          </div>

          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <ServerWakeBanner />
            <main className="flex-1">
              <AnimatedRoutes />
            </main>
          </div>
        </div>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f172a',
              color: '#f1f5f9',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
