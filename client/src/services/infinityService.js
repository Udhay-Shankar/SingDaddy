import api from './api';

/**
 * Infinity CFO Service
 * Complete financial automation features from Infinity AI CFO
 */

// =====================
// CORE FUNCTIONS
// =====================

export const getInfinityStats = async () => {
  const response = await api.get('/infinity/stats');
  return response.data;
};

export const registerOnInfinity = async (password) => {
  const response = await api.post('/infinity/register', { password });
  return response.data;
};

export const getInfinityLoginToken = async () => {
  const response = await api.get('/infinity/login-token');
  return response.data;
};

export const checkConnection = async () => {
  const response = await api.get('/infinity/check');
  return response.data;
};

// =====================
// DASHBOARD & ANALYTICS
// =====================

export const getDashboard = async () => {
  const response = await api.get('/infinity/dashboard');
  return response.data;
};

// =====================
// TRANSACTIONS (BOOKKEEPING)
// =====================

export const getTransactions = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.type) params.append('type', filters.type);
  if (filters.category) params.append('category', filters.category);
  if (filters.limit) params.append('limit', filters.limit);
  
  const response = await api.get(`/infinity/transactions?${params.toString()}`);
  return response.data;
};

export const addTransaction = async (transactionData) => {
  const response = await api.post('/infinity/transactions', transactionData);
  return response.data;
};

export const uploadStatement = async (content, fileName, fileType = 'csv') => {
  const response = await api.post('/infinity/upload-statement', { content, fileName, fileType });
  return response.data;
};

// =====================
// REPORTS
// =====================

export const getPLStatement = async (startDate, endDate) => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const response = await api.get(`/infinity/reports/pl?${params.toString()}`);
  return response.data;
};

export const getCashflowStatement = async (months = 6) => {
  const response = await api.get(`/infinity/reports/cashflow?months=${months}`);
  return response.data;
};

export const getInvestorReport = async () => {
  const response = await api.get('/infinity/reports/investor');
  return response.data;
};

// =====================
// GST
// =====================

export const getGSTCalculation = async (period) => {
  const params = period ? `?period=${period}` : '';
  const response = await api.get(`/infinity/gst${params}`);
  return response.data;
};

// =====================
// CATEGORIES
// =====================

export const getCategories = async () => {
  const response = await api.get('/infinity/categories');
  return response.data;
};

// =====================
// FORMATTING UTILITIES
// =====================

export const formatLakhs = (value) => {
  if (!value && value !== 0) return '₹0L';
  return `₹${(value / 100000).toFixed(1)}L`;
};

export const formatCurrency = (value) => {
  if (!value && value !== 0) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
};

export const formatPercentage = (value) => {
  if (!value && value !== 0) return '0%';
  return `${Number(value).toFixed(1)}%`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export default {
  // Core
  getInfinityStats,
  registerOnInfinity,
  getInfinityLoginToken,
  checkConnection,
  
  // Dashboard
  getDashboard,
  
  // Transactions
  getTransactions,
  addTransaction,
  uploadStatement,
  
  // Reports
  getPLStatement,
  getCashflowStatement,
  getInvestorReport,
  
  // GST
  getGSTCalculation,
  
  // Categories
  getCategories,
  
  // Formatting
  formatLakhs,
  formatCurrency,
  formatPercentage,
  formatDate
};
