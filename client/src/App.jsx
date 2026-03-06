import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import Layout from './components/layout/Layout';
import { ToastProvider } from './components/common/Toast';

// Auth Pages
import SignInPage from './pages/auth/SignInPage';
import SignUpPage from './pages/auth/SignUpPage';
import ForgotPassword from './pages/ForgotPassword';

// App Pages
import Dashboard from './pages/Dashboard';
import LiveCall from './pages/LiveCall';
import Agenda from './pages/Agenda';
import Analysis from './pages/Analysis';
import CallContext from './pages/CallContext';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import CallHistory from './pages/CallHistory';
import Notifications from './pages/Notifications';
import Reports from './pages/reports/Reports';
import Training from './pages/Training';
import TrainingSession from './pages/TrainingSession';
import PitchRecording from './pages/PitchRecording';
import { useUserSync } from './lib/useUserSync';

const ProtectedRoute = ({ children }) => {
    const { isSignedIn, isLoaded } = useAuth();

    if (!isLoaded) {
        return <div className="flex items-center justify-center min-h-screen bg-[#0B0F19] text-white">Carregando...</div>;
    }

    if (!isSignedIn) {
        return <Navigate to="/sign-in" replace />;
    }

    return children;
};

function App() {
    useUserSync();
    return (
        <ToastProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Navigate to="/sign-in" replace />} />
                    <Route path="/sign-in/*" element={<SignInPage />} />
                    <Route path="/sign-up/*" element={<SignUpPage />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    {/* Protected routes wrapped in Layout */}
                    <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
                    <Route path="/call" element={<ProtectedRoute><LiveCall /></ProtectedRoute>} />
                    <Route path="/calls" element={<ProtectedRoute><Layout><CallHistory /></Layout></ProtectedRoute>} />
                    <Route path="/agenda" element={<ProtectedRoute><Layout><Agenda /></Layout></ProtectedRoute>} />
                    <Route path="/calls/:id" element={<ProtectedRoute><Layout><Analysis /></Layout></ProtectedRoute>} />
                    <Route path="/context" element={<ProtectedRoute><Layout><CallContext /></Layout></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>} />
                    <Route path="/notifications" element={<ProtectedRoute><Layout><Notifications /></Layout></ProtectedRoute>} />
                    <Route path="/relatorios" element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
                    <Route path="/training" element={<ProtectedRoute><Layout><Training /></Layout></ProtectedRoute>} />
                    <Route path="/training/objections" element={<ProtectedRoute><Layout><TrainingSession /></Layout></ProtectedRoute>} />
                    <Route path="/training/pitch" element={<ProtectedRoute><Layout><PitchRecording /></Layout></ProtectedRoute>} />

                    {/* Redirect unknown routes */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Router>
        </ToastProvider>
    );
}

export default App;
