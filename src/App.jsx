import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastNotification from './components/ToastNotification';
import { PersistentAdminLayout } from './layouts/AdminLayout';

import LoginPage from './pages/Auth/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import LiveTrackingPage from './pages/LiveTracking/LiveTrackingPage';
import OrdersPage from './pages/Orders/OrdersPage';
import PartnersPage from './pages/DeliveryPartners/PartnersPage';
import AddPartnerPage from './pages/DeliveryPartners/AddPartnerPage';
import PartnerDetailsPage from './pages/DeliveryPartners/PartnerDetailsPage';
import CustomersPage from './pages/Customers/CustomersPage';
import CustomerDetailsPage from './pages/Customers/CustomerDetailsPage';
import SellersPage from './pages/Sellers/SellersPage';
import SellerDetailsPage from './pages/Sellers/SellerDetailsPage';
import EarningsPage from './pages/Earnings/EarningsPage';
import PayoutsPage from './pages/Payouts/PayoutsPage';
import TransactionsPage from './pages/Transactions/TransactionsPage';
import ServiceAreasPage from './pages/ServiceAreas/ServiceAreasPage';
import NotificationsPage from './pages/Notifications/NotificationsPage';
import ReportsPage from './pages/Reports/ReportsPage';
import SupportPage from './pages/Support/SupportPage';
import SettingsPage from './pages/Settings/SettingsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppRoutes() {
  const { isAuthenticated } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <PersistentAdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/live-tracking" element={<LiveTrackingPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/partners" element={<PartnersPage />} />
        <Route path="/partners/add" element={<AddPartnerPage />} />
        <Route path="/partners/:id" element={<PartnerDetailsPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:id" element={<CustomerDetailsPage />} />
        <Route path="/sellers" element={<SellersPage />} />
        <Route path="/sellers/:id" element={<SellerDetailsPage />} />
        <Route path="/earnings" element={<EarningsPage />} />
        <Route path="/payouts" element={<PayoutsPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/service-areas" element={<ServiceAreasPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/settings" element={<SettingsPage defaultTab="general" />} />
        <Route path="/profile" element={<SettingsPage defaultTab="profile" />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ToastNotification />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
