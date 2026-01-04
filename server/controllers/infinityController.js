const { 
  fetchInfinityStats, 
  registerOnInfinity, 
  checkInfinityUser, 
  generateInfinityToken, 
  processStatement, 
  getTransactionStats,
  getDashboard,
  getTransactions,
  addTransaction,
  generatePLStatement,
  generateCashflowStatement,
  generateInvestorReport,
  calculateGST,
  getCategories
} = require('../services/infinityService');
const User = require('../models/User');

/**
 * @desc    Get Infinity stats for current user
 * @route   GET /api/infinity/stats
 * @access  Private
 */
exports.getInfinityStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // First try to get stats from transactions we've processed
    const txnStats = await getTransactionStats(user.email);
    
    if (txnStats.exists && txnStats.data) {
      return res.status(200).json({
        success: true,
        connected: true,
        data: txnStats.data
      });
    }

    // Fall back to checking if user exists
    const result = await fetchInfinityStats(user.email);
    
    if (!result.exists) {
      return res.status(404).json({
        success: false,
        message: 'No Infinity account found. Please connect to Infinity first.',
        noAccount: true
      });
    }

    // User exists but may not have stats yet
    if (result.noStats || !result.data) {
      return res.status(200).json({
        success: true,
        connected: true,
        message: 'Connected to Infinity! Upload a bank statement to see stats here.',
        data: null
      });
    }
    
    res.status(200).json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Error getting Infinity stats:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch Infinity stats'
    });
  }
};

/**
 * @desc    Register user on Infinity platform (directly in Infinity's MongoDB)
 * @route   POST /api/infinity/register
 * @access  Private
 */
exports.registerOnInfinity = async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Register directly in Infinity's database
    const registerResult = await registerOnInfinity({
      name: user.name,
      email: user.email,
      password: password
    });

    if (registerResult.exists) {
      return res.status(200).json({
        success: true,
        message: 'Already connected to Infinity!',
        alreadyExists: true,
        infinityUrl: process.env.INFINITY_API_URL
      });
    }

    res.status(201).json({
      success: true,
      message: 'Successfully connected to Infinity!',
      infinityUrl: process.env.INFINITY_API_URL
    });
  } catch (error) {
    console.error('Error registering on Infinity:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to connect to Infinity'
    });
  }
};

/**
 * @desc    Get auto-login token for Infinity
 * @route   GET /api/infinity/login-token
 * @access  Private
 */
exports.getLoginToken = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const result = await generateInfinityToken(user.email);
    
    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message || 'Failed to generate login token'
      });
    }
    
    res.status(200).json({
      success: true,
      token: result.token,
      infinityUrl: process.env.INFINITY_API_URL
    });
  } catch (error) {
    console.error('Error getting login token:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get login token'
    });
  }
};

/**
 * @desc    Upload and process bank statement
 * @route   POST /api/infinity/upload-statement
 * @access  Private
 */
exports.uploadStatement = async (req, res) => {
  try {
    const { content, fileName, fileType } = req.body;
    
    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Statement content is required'
      });
    }

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is connected to Infinity
    const { exists } = await checkInfinityUser(user.email);
    if (!exists) {
      return res.status(400).json({
        success: false,
        message: 'Please connect to Infinity first'
      });
    }

    // Process the statement (with fileType for PDF support)
    const result = await processStatement(user.email, content, fileName || 'statement.csv', fileType || 'csv');
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }
    
    res.status(200).json({
      success: true,
      message: result.message,
      summary: result.summary
    });
  } catch (error) {
    console.error('Error uploading statement:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process statement'
    });
  }
};

/**
 * @desc    Check if user is connected to Infinity
 * @route   GET /api/infinity/check
 * @access  Private
 */
exports.checkConnection = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { exists } = await checkInfinityUser(user.email);
    
    res.status(200).json({
      success: true,
      connected: exists
    });
  } catch (error) {
    console.error('Error checking Infinity connection:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to check connection'
    });
  }
};

/**
 * @desc    Get full dashboard data
 * @route   GET /api/infinity/dashboard
 * @access  Private
 */
exports.getInfinityDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const result = await getDashboard(user.email);
    
    if (!result.exists) {
      return res.status(404).json({ success: false, message: 'No Infinity account found', noAccount: true });
    }

    if (result.noData) {
      return res.status(200).json({ success: true, connected: true, noData: true, message: 'Upload a bank statement to see your dashboard' });
    }

    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error getting dashboard:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all transactions
 * @route   GET /api/infinity/transactions
 * @access  Private
 */
exports.getInfinityTransactions = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const { startDate, endDate, type, category, limit } = req.query;
    const result = await getTransactions(user.email, { startDate, endDate, type, category, limit: parseInt(limit) || 100 });

    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error getting transactions:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Add a new transaction
 * @route   POST /api/infinity/transactions
 * @access  Private
 */
exports.addInfinityTransaction = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const result = await addTransaction(user.email, req.body);
    res.status(201).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error adding transaction:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Generate P&L Statement
 * @route   GET /api/infinity/reports/pl
 * @access  Private
 */
exports.getPLStatement = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const { startDate, endDate } = req.query;
    const now = new Date();
    const start = startDate || new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const end = endDate || now.toISOString();

    const result = await generatePLStatement(user.email, start, end);
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error generating P&L:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Generate Cashflow Statement
 * @route   GET /api/infinity/reports/cashflow
 * @access  Private
 */
exports.getCashflowStatement = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const months = parseInt(req.query.months) || 6;
    const result = await generateCashflowStatement(user.email, months);
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error generating cashflow:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Generate Investor Report
 * @route   GET /api/infinity/reports/investor
 * @access  Private
 */
exports.getInvestorReport = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const result = await generateInvestorReport(user.email);
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error generating investor report:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Calculate GST for a period
 * @route   GET /api/infinity/gst
 * @access  Private
 */
exports.getGSTCalculation = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const now = new Date();
    const period = req.query.period || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const result = await calculateGST(user.email, period);
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error calculating GST:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get expense categories
 * @route   GET /api/infinity/categories
 * @access  Private
 */
exports.getInfinityCategories = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const result = await getCategories(user.email);
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};