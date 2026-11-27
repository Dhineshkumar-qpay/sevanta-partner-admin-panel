import React, { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';
import {
  INITIAL_PARTNERS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_SELLERS,
  INITIAL_PAYOUTS,
  INITIAL_TRANSACTIONS,
  INITIAL_SERVICE_AREAS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TICKETS,
} from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('sevanta_admin_auth') === 'true'
  );
  const [adminUser, setAdminUser] = useState({
    name: 'Aravind Menon',
    email: 'aravind.menon@sevanta.in',
    role: 'Super Admin',
    phone: '+91 98450 11223',
    avatar: 'AM',
    city: 'Bengaluru HQ',
  });

  const [globalSearch, setGlobalSearch] = useState('');
  const [globalDateRange, setGlobalDateRange] = useState('30d');
  const [pageMeta, setPageMeta] = useState({ title: '', breadcrumbs: [] });

  const [partners, setPartners] = useState(INITIAL_PARTNERS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [sellers, setSellers] = useState(INITIAL_SELLERS);
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [serviceAreas, setServiceAreas] = useState(INITIAL_SERVICE_AREAS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);

  const [settings, setSettings] = useState({
    platformName: 'Sevanta Logistics Pvt. Ltd.',
    supportEmail: 'support@sevanta.in',
    supportPhone: '+91 80 4560 9000',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    baseDeliveryFee: 35,
    perKmRate: 9,
    freeDeliveryThreshold: 599,
    maxAssignmentRadiusKm: 6,
    platformCommissionPct: 15,
    gstPct: 18,
    minPayoutAmount: 500,
    autoPayoutEnabled: false,
    emailAlerts: true,
    smsAlerts: true,
    twoFactorRequired: true,
  });

  const login = (email) => {
    localStorage.setItem('sevanta_admin_auth', 'true');
    setIsAuthenticated(true);
    if (email) {
      setAdminUser((prev) => ({ ...prev, email }));
    }
    toast.success('Signed in to Sevanta Admin');
  };

  const logout = () => {
    localStorage.removeItem('sevanta_admin_auth');
    setIsAuthenticated(false);
    toast.success('Signed out successfully');
  };

  // Partner CRUD
  const updatePartner = (id, updates, message) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    if (message) toast.success(message);
  };

  const addPartner = (newPartner) => {
    const id = `DP-${1049 + partners.length}`;
    const initials = newPartner.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const record = {
      ...newPartner,
      id,
      avatar: initials || 'DP',
      verificationStatus: 'Pending',
      onlineStatus: 'Offline',
      accountStatus: 'Active',
      totalDeliveries: 0,
      rating: 5.0,
      registrationDate: new Date().toISOString().slice(0, 10),
      earningsTotal: 0,
      earningsMonth: 0,
      onTimeRate: '100%',
      acceptanceRate: '100%',
      lat: 12.9716,
      lng: 77.5946,
    };
    setPartners((prev) => [record, ...prev]);
    toast.success(`Delivery partner ${record.name} added`);
    return record;
  };

  // Order CRUD
  const updateOrder = (id, updates, message) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...updates } : o))
    );
    if (message) toast.success(message);
  };

  // Customer CRUD
  const updateCustomer = (id, updates, message) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    if (message) toast.success(message);
  };

  // Seller CRUD
  const updateSeller = (id, updates, message) => {
    setSellers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    if (message) toast.success(message);
  };

  // Payout Actions
  const updatePayout = (id, updates, message) => {
    setPayouts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    if (message) toast.success(message);
  };

  // Service Areas
  const addServiceArea = (area) => {
    const id = `AREA-0${serviceAreas.length + 1}`;
    setServiceAreas((prev) => [...prev, { ...area, id, activePartners: 12 }]);
    toast.success(`Service area "${area.name}" added`);
  };

  const updateServiceArea = (id, updates, message) => {
    setServiceAreas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    if (message) toast.success(message);
  };

  // Notifications
  const sendNotification = (payload) => {
    const id = `NTF-${401 + notifications.length}`;
    const record = {
      ...payload,
      id,
      sentAt: payload.scheduleDate || 'Just now',
      status: payload.scheduleDate ? 'Scheduled' : 'Sent',
      deliveredCount: payload.scheduleDate ? 0 : 185,
    };
    setNotifications((prev) => [record, ...prev]);
    toast.success(
      payload.scheduleDate
        ? 'Notification scheduled (mock)'
        : 'Notification dispatched (mock)'
    );
  };

  // Tickets
  const updateTicket = (id, updates, message) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
    if (message) toast.success(message);
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        setAdminUser,
        login,
        logout,
        globalSearch,
        setGlobalSearch,
        globalDateRange,
        setGlobalDateRange,
        pageMeta,
        setPageMeta,
        partners,
        addPartner,
        updatePartner,
        orders,
        updateOrder,
        customers,
        updateCustomer,
        sellers,
        updateSeller,
        payouts,
        updatePayout,
        transactions,
        setTransactions,
        serviceAreas,
        addServiceArea,
        updateServiceArea,
        notifications,
        sendNotification,
        tickets,
        updateTicket,
        settings,
        setSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
