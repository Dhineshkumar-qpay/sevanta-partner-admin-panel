/**
 * API Service Layer
 * Clean abstraction ready for future REST API integration.
 * Replace mock implementations with fetch/axios calls against VITE_API_BASE_URL.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = {
  baseUrl: API_BASE_URL,

  async request(endpoint, options = {}) {
    // Future REST integration point:
    // const response = await fetch(`${this.baseUrl}${endpoint}`, {
    //   headers: { 'Content-Type': 'application/json', ...options.headers },
    //   ...options,
    // });
    // if (!response.ok) throw new Error(`API Error: ${response.status}`);
    // return response.json();
    return { ok: true, endpoint, options };
  },
};

export const endpoints = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    profile: '/auth/me',
  },
  dashboard: '/dashboard/summary',
  partners: '/delivery-partners',
  orders: '/orders',
  customers: '/customers',
  sellers: '/sellers',
  earnings: '/finance/earnings',
  payouts: '/finance/payouts',
  transactions: '/finance/transactions',
  serviceAreas: '/operations/service-areas',
  notifications: '/operations/notifications',
  reports: '/reports',
  tickets: '/support/tickets',
  settings: '/system/settings',
};
