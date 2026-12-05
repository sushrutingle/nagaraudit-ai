import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useStore } from './store/useStore';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import InspectorDashboard from './pages/InspectorDashboard';
import ContractorDashboard from './pages/ContractorDashboard';
import CitizenDashboard from './pages/CitizenDashboard';
import Complaints from './pages/Complaints';
import ComplaintDetail from './pages/ComplaintDetail';
import SubmitComplaint from './pages/SubmitComplaint';
import WorkOrders from './pages/WorkOrders';
import WorkOrderDetail from './pages/WorkOrderDetail';
import WorkOrderReview from './pages/WorkOrderReview';
import Permits from './pages/Permits';
import PermitDetail from './pages/PermitDetail';
import Contractors from './pages/Contractors';
import ContractorDetail from './pages/ContractorDetail';
import MapView from './pages/MapView';
import MetroPassport from './pages/MetroPassport';
import SmartParking from './pages/SmartParking';
import Reports from './pages/Reports';
import ReportDetail from './pages/ReportDetail';
import RecurringFailures from './pages/RecurringFailures';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

function RoleDashboard({ role }) {
  switch (role) {
    case 'DEPARTMENT_OFFICER':
      return <OfficerDashboard />;
    case 'ROAD_INSPECTOR':
      return <InspectorDashboard />;
    case 'CONTRACTOR':
      return <ContractorDashboard />;
    case 'CITIZEN':
      return <CitizenDashboard />;
    case 'ADMIN':
    default:
      return <AdminDashboard />;
  }
}

function RedirectToLogin() {
  const location = useLocation();
  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

function AppShell() {
  const { user, isAuthenticated, roleConfig, setUser, logout } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogin = (role, label) => {
    setUser({
      uid: `demo-${role.toLowerCase()}`,
      name: label,
      role,
    });
  };

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<RedirectToLogin />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        user={user}
        roleConfig={roleConfig}
        logout={logout}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <TopBar user={user} logout={logout} onToggleMenu={() => setMobileMenuOpen((v) => !v)} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<RoleDashboard role={user?.role} />} />
            <Route path="/dashboard" element={<RoleDashboard role={user?.role} />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/complaints/new" element={<SubmitComplaint />} />
            <Route path="/complaints/:id" element={<ComplaintDetail />} />
            <Route path="/work-orders" element={<WorkOrders />} />
            <Route path="/work-orders/:id" element={<WorkOrderDetail />} />
            <Route path="/work-orders/:id/review" element={<WorkOrderReview />} />
            <Route path="/permits" element={<Permits />} />
            <Route path="/permits/:id" element={<PermitDetail />} />
            <Route path="/contractors" element={<Contractors />} />
            <Route path="/contractors/:id" element={<ContractorDetail />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/metro" element={<MetroPassport />} />
            <Route path="/parking" element={<SmartParking />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetail />} />
            <Route path="/analytics/recurring" element={<RecurringFailures />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
