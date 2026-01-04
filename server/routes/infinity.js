const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { 
  getInfinityStats, 
  registerOnInfinity, 
  checkConnection,
  getLoginToken,
  uploadStatement,
  getInfinityDashboard,
  getInfinityTransactions,
  addInfinityTransaction,
  getPLStatement,
  getCashflowStatement,
  getInvestorReport,
  getGSTCalculation,
  getInfinityCategories
} = require('../controllers/infinityController');

// Protected routes - Core
router.get('/stats', protect, getInfinityStats);
router.get('/check', protect, checkConnection);
router.get('/login-token', protect, getLoginToken);
router.post('/register', protect, registerOnInfinity);
router.post('/upload-statement', protect, uploadStatement);

// Dashboard & Analytics
router.get('/dashboard', protect, getInfinityDashboard);

// Transactions (Bookkeeping)
router.get('/transactions', protect, getInfinityTransactions);
router.post('/transactions', protect, addInfinityTransaction);

// Reports
router.get('/reports/pl', protect, getPLStatement);
router.get('/reports/cashflow', protect, getCashflowStatement);
router.get('/reports/investor', protect, getInvestorReport);

// GST
router.get('/gst', protect, getGSTCalculation);

// Categories
router.get('/categories', protect, getInfinityCategories);

module.exports = router;
