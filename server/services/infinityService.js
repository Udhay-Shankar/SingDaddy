/**
 * Infinity Service - AI CFO Integration
 * Provides complete financial automation features from Infinity
 * Features: Dashboard, Transactions, P&L, Cashflow, GST, Reports, AI Advisor
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { TextractClient, AnalyzeDocumentCommand, DetectDocumentTextCommand } = require('@aws-sdk/client-textract');

// AWS Textract Configuration (Infinity's AWS credentials)
const textractClient = new TextractClient({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'AKIAZQ3DQWLHP7JMVWM3',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'infinity-textract-key'
  }
});

// Infinity MongoDB connection string
const INFINITY_MONGO_URI = 'mongodb+srv://CFO-Login:qzJExUAezWWY87Z1@portfolio.blg8lko.mongodb.net/?retryWrites=true&w=majority&appName=Portfolio';
const INFINITY_JWT_SECRET = process.env.JWT_SECRET || 'infinity-singularity-shared-secret-2025';

// Cache the connection and models
let infinityConnection = null;
let InfinityUser = null;
let InfinityTransaction = null;
let InfinityCategory = null;
let InfinityReport = null;

/**
 * Get or create Infinity MongoDB connection
 */
const getInfinityConnection = async () => {
  if (infinityConnection && infinityConnection.readyState === 1) {
    return infinityConnection;
  }

  try {
    infinityConnection = await mongoose.createConnection(INFINITY_MONGO_URI, {
      dbName: 'test'
    });
    
    // User Schema
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      company: { type: String },
      gstin: { type: String },
      plan: { type: String, default: 'starter' },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    });

    // Transaction Schema (for full bookkeeping)
    const transactionSchema = new mongoose.Schema({
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      date: { type: Date, required: true },
      description: { type: String, required: true },
      amount: { type: Number, required: true },
      type: { type: String, enum: ['credit', 'debit'], required: true },
      category: { type: String, default: 'Uncategorized' },
      subCategory: { type: String },
      balance: { type: Number },
      reference: { type: String },
      bankAccount: { type: String },
      gstApplicable: { type: Boolean, default: false },
      gstRate: { type: Number, default: 0 },
      gstAmount: { type: Number, default: 0 },
      invoiceNumber: { type: String },
      partyName: { type: String },
      partyGstin: { type: String },
      notes: { type: String },
      reconciled: { type: Boolean, default: false },
      source: { type: String, default: 'manual' },
      createdAt: { type: Date, default: Date.now }
    });

    // Category Schema
    const categorySchema = new mongoose.Schema({
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: { type: String, required: true },
      type: { type: String, enum: ['income', 'expense'], required: true },
      color: { type: String, default: '#667eea' },
      icon: { type: String },
      budget: { type: Number },
      isDefault: { type: Boolean, default: false }
    });

    // Report Schema
    const reportSchema = new mongoose.Schema({
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      type: { type: String, enum: ['pl', 'cashflow', 'balance_sheet', 'gst', 'investor'], required: true },
      period: { type: String },
      startDate: { type: Date },
      endDate: { type: Date },
      data: { type: mongoose.Schema.Types.Mixed },
      generatedAt: { type: Date, default: Date.now }
    });

    // Get or create models
    InfinityUser = infinityConnection.models.User || infinityConnection.model('User', userSchema);
    InfinityTransaction = infinityConnection.models.Transaction || infinityConnection.model('Transaction', transactionSchema);
    InfinityCategory = infinityConnection.models.Category || infinityConnection.model('Category', categorySchema);
    InfinityReport = infinityConnection.models.Report || infinityConnection.model('Report', reportSchema);
    
    console.log('✅ Connected to Infinity MongoDB');
    return infinityConnection;
  } catch (error) {
    console.error('❌ Error connecting to Infinity MongoDB:', error.message);
    throw error;
  }
};

// =====================
// USER MANAGEMENT
// =====================

/**
 * Register a new user directly in Infinity's database
 */
const registerOnInfinity = async (userData) => {
  try {
    await getInfinityConnection();
    
    const existingUser = await InfinityUser.findOne({ email: userData.email });
    
    if (existingUser) {
      return { success: true, exists: true, message: 'Account already exists on Infinity' };
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const newUser = await InfinityUser.create({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      company: userData.company || '',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default categories for the user
    await createDefaultCategories(newUser._id);
    
    console.log(`✅ Created Infinity user: ${userData.email}`);
    
    return { 
      success: true, 
      exists: false,
      data: { 
        id: newUser._id,
        email: newUser.email,
        name: newUser.name 
      }
    };
  } catch (error) {
    console.error('Error registering on Infinity:', error.message);
    throw error;
  }
};

/**
 * Check if user exists in Infinity
 */
const checkInfinityUser = async (email) => {
  try {
    await getInfinityConnection();
    const user = await InfinityUser.findOne({ email });
    return { exists: !!user, user };
  } catch (error) {
    console.error('Error checking Infinity user:', error.message);
    return { exists: false, user: null };
  }
};

/**
 * Generate JWT token for auto-login
 */
const generateInfinityToken = async (email) => {
  try {
    await getInfinityConnection();
    const user = await InfinityUser.findOne({ email });
    
    if (!user) {
      return { success: false, message: 'User not found in Infinity' };
    }
    
    const token = jwt.sign(
      { id: user._id, email: user.email },
      INFINITY_JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    return { success: true, token, userId: user._id };
  } catch (error) {
    console.error('Error generating Infinity token:', error.message);
    throw error;
  }
};

// =====================
// TRANSACTION MANAGEMENT
// =====================

/**
 * Create default categories for new user
 */
const createDefaultCategories = async (userId) => {
  const defaultCategories = [
    { name: 'Revenue', type: 'income', color: '#10b981', icon: 'dollar' },
    { name: 'Salary Income', type: 'income', color: '#3b82f6', icon: 'briefcase' },
    { name: 'Investment Income', type: 'income', color: '#8b5cf6', icon: 'trending-up' },
    { name: 'Other Income', type: 'income', color: '#6366f1', icon: 'plus' },
    { name: 'Salary & Wages', type: 'expense', color: '#ef4444', icon: 'users' },
    { name: 'Rent', type: 'expense', color: '#f97316', icon: 'home' },
    { name: 'Utilities', type: 'expense', color: '#eab308', icon: 'zap' },
    { name: 'Marketing', type: 'expense', color: '#ec4899', icon: 'megaphone' },
    { name: 'Cloud & Hosting', type: 'expense', color: '#06b6d4', icon: 'cloud' },
    { name: 'Software & Subscriptions', type: 'expense', color: '#14b8a6', icon: 'box' },
    { name: 'Travel', type: 'expense', color: '#f59e0b', icon: 'plane' },
    { name: 'Office Supplies', type: 'expense', color: '#84cc16', icon: 'package' },
    { name: 'Professional Services', type: 'expense', color: '#a855f7', icon: 'briefcase' },
    { name: 'Other Expenses', type: 'expense', color: '#6b7280', icon: 'more-horizontal' }
  ];

  for (const cat of defaultCategories) {
    await InfinityCategory.create({ ...cat, userId, isDefault: true });
  }
};

/**
 * Add a transaction
 */
const addTransaction = async (userEmail, transactionData) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) throw new Error('User not found');

    if (!transactionData.category) {
      transactionData.category = categorizeTransaction(transactionData.description);
    }

    if (transactionData.gstApplicable && transactionData.gstRate) {
      transactionData.gstAmount = (transactionData.amount * transactionData.gstRate) / 100;
    }

    const transaction = await InfinityTransaction.create({
      userId: user._id,
      ...transactionData,
      createdAt: new Date()
    });

    return { success: true, data: transaction };
  } catch (error) {
    console.error('Error adding transaction:', error.message);
    throw error;
  }
};

/**
 * Get all transactions for a user
 */
const getTransactions = async (userEmail, filters = {}) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) return { success: false, data: [] };

    let query = { userId: user._id };

    if (filters.startDate && filters.endDate) {
      query.date = { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) };
    }
    if (filters.type) query.type = filters.type;
    if (filters.category) query.category = filters.category;

    const transactions = await InfinityTransaction.find(query)
      .sort({ date: -1 })
      .limit(filters.limit || 100);

    return { success: true, data: transactions };
  } catch (error) {
    console.error('Error getting transactions:', error.message);
    throw error;
  }
};

/**
 * Import transactions from bank statement (CSV or PDF)
 * Uses AWS Textract for PDF processing via Infinity
 */
const processStatement = async (userEmail, fileContent, fileName, fileType) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) throw new Error('User not found');

    let transactions = [];
    
    // Handle PDF files using AWS Textract
    if (fileType === 'pdf' || fileName.toLowerCase().endsWith('.pdf')) {
      const pdfBuffer = Buffer.from(fileContent, 'base64');
      transactions = await processWithTextract(pdfBuffer);
    } else {
      // Handle CSV/TXT files
      transactions = parseStatementData(fileContent);
    }
    
    if (transactions.length === 0) {
      return { success: false, message: 'No valid transactions found in the file' };
    }

    const savedTransactions = [];
    for (const txn of transactions) {
      const saved = await InfinityTransaction.create({
        userId: user._id,
        ...txn,
        source: 'bank_statement',
        createdAt: new Date()
      });
      savedTransactions.push(saved);
    }

    const totalCredit = transactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
    const totalDebit = transactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);

    return {
      success: true,
      message: `Imported ${savedTransactions.length} transactions`,
      summary: {
        totalTransactions: savedTransactions.length,
        totalCredit,
        totalDebit,
        netFlow: totalCredit - totalDebit
      }
    };
  } catch (error) {
    console.error('Error importing transactions:', error.message);
    throw error;
  }
};

/**
 * Process PDF with AWS Textract
 * Uses table extraction for bank statements
 */
const processWithTextract = async (pdfBuffer) => {
  try {
    // Use AnalyzeDocument for table extraction (better for bank statements)
    const command = new AnalyzeDocumentCommand({
      Document: {
        Bytes: pdfBuffer
      },
      FeatureTypes: ['TABLES', 'FORMS']
    });

    const response = await textractClient.send(command);
    
    // Extract tables from response
    const transactions = parseTextractResponse(response);
    
    if (transactions.length > 0) {
      return transactions;
    }
    
    // Fallback: Use simple text detection if table extraction fails
    const textCommand = new DetectDocumentTextCommand({
      Document: {
        Bytes: pdfBuffer
      }
    });
    
    const textResponse = await textractClient.send(textCommand);
    return parseTextractTextResponse(textResponse);
    
  } catch (error) {
    console.error('Textract error:', error.message);
    // Fallback to basic PDF text parsing if Textract fails
    return parsePDFContentFallback(pdfBuffer);
  }
};

/**
 * Parse Textract table response
 */
const parseTextractResponse = (response) => {
  const transactions = [];
  const blocks = response.Blocks || [];
  
  // Find all TABLE blocks
  const tables = blocks.filter(b => b.BlockType === 'TABLE');
  
  for (const table of tables) {
    const cells = blocks.filter(b => 
      b.BlockType === 'CELL' && 
      table.Relationships?.some(r => r.Type === 'CHILD' && r.Ids?.includes(b.Id))
    );
    
    // Group cells by row
    const rows = {};
    cells.forEach(cell => {
      const rowIndex = cell.RowIndex;
      if (!rows[rowIndex]) rows[rowIndex] = [];
      rows[rowIndex].push({
        col: cell.ColumnIndex,
        text: getCellText(cell, blocks)
      });
    });
    
    // Skip header row, process data rows
    const rowIndices = Object.keys(rows).map(Number).sort((a, b) => a - b);
    
    for (let i = 1; i < rowIndices.length; i++) {
      const row = rows[rowIndices[i]];
      if (!row || row.length < 3) continue;
      
      // Sort cells by column index
      row.sort((a, b) => a.col - b.col);
      const cellTexts = row.map(c => c.text);
      
      // Try to extract transaction data
      const txn = extractTransactionFromRow(cellTexts);
      if (txn) transactions.push(txn);
    }
  }
  
  return transactions;
};

/**
 * Get text content from a cell
 */
const getCellText = (cell, blocks) => {
  if (!cell.Relationships) return '';
  
  const childRel = cell.Relationships.find(r => r.Type === 'CHILD');
  if (!childRel) return '';
  
  const words = childRel.Ids
    .map(id => blocks.find(b => b.Id === id))
    .filter(b => b && b.BlockType === 'WORD')
    .map(b => b.Text)
    .join(' ');
  
  return words.trim();
};

/**
 * Extract transaction from table row
 */
const extractTransactionFromRow = (cells) => {
  // Common formats: [Date, Description, Debit, Credit, Balance] or variations
  const datePattern = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*\d{0,4})/i;
  const amountPattern = /^[\d,]+\.?\d{0,2}$/;
  
  let date = null;
  let description = '';
  let amounts = [];
  
  for (const cell of cells) {
    const dateMatch = cell.match(datePattern);
    if (dateMatch && !date) {
      date = parseDate(dateMatch[1]);
      continue;
    }
    
    const cleanCell = cell.replace(/,/g, '').trim();
    if (amountPattern.test(cleanCell) && parseFloat(cleanCell) > 0) {
      amounts.push(parseFloat(cleanCell));
    } else if (cell.length > 2 && !date) {
      description = cell;
    } else if (cell.length > 2 && date) {
      description = description ? `${description} ${cell}` : cell;
    }
  }
  
  if (!date || amounts.length === 0) return null;
  
  // Determine credit/debit - usually debit comes before credit in bank statements
  let amount = amounts[0];
  let type = 'debit';
  let balance = amounts.length > 1 ? amounts[amounts.length - 1] : 0;
  
  // If there are multiple amounts, check for credit indicator
  if (amounts.length >= 2) {
    const cellsJoined = cells.join(' ').toLowerCase();
    if (cellsJoined.includes('cr') || cellsJoined.includes('credit')) {
      type = 'credit';
      amount = amounts.find(a => a > 0) || amounts[0];
    }
  }
  
  return {
    date,
    description: description.substring(0, 200) || 'Transaction',
    amount,
    type,
    balance,
    category: categorizeTransaction(description)
  };
};

/**
 * Parse Textract text-only response
 */
const parseTextractTextResponse = (response) => {
  const blocks = response.Blocks || [];
  const lines = blocks
    .filter(b => b.BlockType === 'LINE')
    .map(b => b.Text)
    .filter(Boolean);
  
  return parsePDFContent(lines.join('\n'));
};

/**
 * Fallback PDF parsing without Textract
 */
const parsePDFContentFallback = async (pdfBuffer) => {
  // Simple text extraction fallback
  const text = pdfBuffer.toString('utf-8');
  return parsePDFContent(text);
};

/**
 * Parse PDF content to extract transactions
 */
const parsePDFContent = (text) => {
  const transactions = [];
  const lines = text.split('\n').filter(line => line.trim());
  
  // Common date patterns in bank statements
  const datePattern = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})/i;
  // Amount pattern (handles Indian format with commas)
  const amountPattern = /[\d,]+\.?\d{0,2}/g;
  
  for (const line of lines) {
    // Skip header lines and empty lines
    if (!line.trim() || line.toLowerCase().includes('date') && line.toLowerCase().includes('description')) {
      continue;
    }
    
    const dateMatch = line.match(datePattern);
    if (!dateMatch) continue;
    
    // Extract amounts from the line
    const amounts = line.match(amountPattern) || [];
    const numericAmounts = amounts
      .map(a => parseFloat(a.replace(/,/g, '')))
      .filter(a => !isNaN(a) && a > 0);
    
    if (numericAmounts.length === 0) continue;
    
    // Parse the date
    let date;
    try {
      const dateStr = dateMatch[1];
      date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        // Try DD/MM/YYYY or DD-MM-YYYY format
        const parts = dateStr.split(/[\/\-\s]+/);
        if (parts.length >= 3) {
          const d = parseInt(parts[0]);
          const m = parseInt(parts[1]) - 1 || getMonthIndex(parts[1]);
          const y = parseInt(parts[2]);
          date = new Date(y < 100 ? 2000 + y : y, m, d);
        }
      }
    } catch {
      date = new Date();
    }
    
    if (isNaN(date.getTime())) continue;
    
    // Extract description (text between date and amounts)
    let description = line.replace(dateMatch[0], '').trim();
    numericAmounts.forEach(amt => {
      description = description.replace(amt.toString(), '').replace(amt.toLocaleString(), '');
    });
    description = description.replace(/[\d,\.]+/g, '').trim() || 'Transaction';
    
    // Determine if credit or debit based on position/keywords
    const isCredit = line.toLowerCase().includes('cr') || 
                     line.toLowerCase().includes('credit') ||
                     line.toLowerCase().includes('deposit') ||
                     line.toLowerCase().includes('received');
    
    const amount = numericAmounts[0];
    const balance = numericAmounts.length > 1 ? numericAmounts[numericAmounts.length - 1] : 0;
    
    transactions.push({
      date,
      description: description.substring(0, 200), // Limit description length
      amount,
      type: isCredit ? 'credit' : 'debit',
      balance,
      category: categorizeTransaction(description)
    });
  }
  
  return transactions;
};

/**
 * Get month index from month name
 */
const getMonthIndex = (monthStr) => {
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const idx = months.findIndex(m => monthStr.toLowerCase().startsWith(m));
  return idx >= 0 ? idx : 0;
};

/**
 * Parse date string into Date object
 */
const parseDate = (dateStr) => {
  if (!dateStr) return new Date();
  
  try {
    // Try standard Date parsing first
    let date = new Date(dateStr);
    if (!isNaN(date.getTime())) return date;
    
    // Try DD/MM/YYYY or DD-MM-YYYY format
    const parts = dateStr.split(/[\/\-\s]+/);
    if (parts.length >= 2) {
      const d = parseInt(parts[0]);
      let m, y;
      
      // Check if second part is month name
      if (isNaN(parseInt(parts[1]))) {
        m = getMonthIndex(parts[1]);
        y = parts[2] ? parseInt(parts[2]) : new Date().getFullYear();
      } else {
        m = parseInt(parts[1]) - 1;
        y = parts[2] ? parseInt(parts[2]) : new Date().getFullYear();
      }
      
      y = y < 100 ? 2000 + y : y;
      date = new Date(y, m, d);
      if (!isNaN(date.getTime())) return date;
    }
    
    return new Date();
  } catch {
    return new Date();
  }
};

/**
 * Parse bank statement CSV content
 */
const parseStatementData = (content) => {
  const transactions = [];
  const lines = content.split('\n').filter(line => line.trim());
  const startIndex = lines[0].toLowerCase().includes('date') ? 1 : 0;
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',').map(p => p.trim().replace(/"/g, ''));
    
    if (parts.length >= 3) {
      const dateStr = parts[0];
      const description = parts[1] || 'Transaction';
      const debit = parseFloat(parts[2]) || 0;
      const credit = parseFloat(parts[3]) || 0;
      const balance = parseFloat(parts[4]) || 0;
      
      let date;
      try {
        date = new Date(dateStr);
        if (isNaN(date.getTime())) {
          const [d, m, y] = dateStr.split(/[\/\-]/);
          date = new Date(y, m - 1, d);
        }
      } catch {
        date = new Date();
      }
      
      const amount = credit > 0 ? credit : debit;
      const type = credit > 0 ? 'credit' : 'debit';
      
      if (amount > 0) {
        transactions.push({
          date,
          description,
          amount,
          type,
          balance,
          category: categorizeTransaction(description)
        });
      }
    }
  }
  
  return transactions;
};

/**
 * Auto-categorize transaction based on description
 */
const categorizeTransaction = (description) => {
  const desc = description.toLowerCase();
  
  if (desc.includes('salary') || desc.includes('payroll')) return 'Salary Income';
  if (desc.includes('invoice') || desc.includes('payment received') || desc.includes('client')) return 'Revenue';
  if (desc.includes('interest') || desc.includes('dividend')) return 'Investment Income';
  if (desc.includes('rent') || desc.includes('lease')) return 'Rent';
  if (desc.includes('electric') || desc.includes('power') || desc.includes('water') || desc.includes('utility')) return 'Utilities';
  if (desc.includes('internet') || desc.includes('broadband') || desc.includes('wifi')) return 'Utilities';
  if (desc.includes('aws') || desc.includes('cloud') || desc.includes('hosting') || desc.includes('server')) return 'Cloud & Hosting';
  if (desc.includes('subscription') || desc.includes('saas') || desc.includes('software')) return 'Software & Subscriptions';
  if (desc.includes('marketing') || desc.includes('ads') || desc.includes('google ads') || desc.includes('facebook')) return 'Marketing';
  if (desc.includes('travel') || desc.includes('flight') || desc.includes('hotel') || desc.includes('uber') || desc.includes('ola')) return 'Travel';
  if (desc.includes('employee') || desc.includes('wages') || desc.includes('contractor')) return 'Salary & Wages';
  if (desc.includes('legal') || desc.includes('accounting') || desc.includes('consultant')) return 'Professional Services';
  if (desc.includes('office') || desc.includes('supplies') || desc.includes('stationery')) return 'Office Supplies';
  
  return desc.includes('credit') || desc.includes('received') ? 'Other Income' : 'Other Expenses';
};

// =====================
// DASHBOARD & ANALYTICS
// =====================

/**
 * Get complete dashboard data
 */
const getDashboard = async (userEmail) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) return { exists: false, data: null };

    const transactions = await InfinityTransaction.find({ userId: user._id }).sort({ date: -1 });
    
    if (transactions.length === 0) {
      return { exists: true, data: null, noData: true };
    }

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const thisMonthTxns = transactions.filter(t => new Date(t.date) >= thisMonth);
    const lastMonthTxns = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= lastMonth && d < thisMonth;
    });

    const totalRevenue = transactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    const monthlyRevenue = thisMonthTxns.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = thisMonthTxns.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    const lastMonthRevenue = lastMonthTxns.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
    const lastMonthExpenses = lastMonthTxns.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);

    const latestBalance = transactions[0]?.balance || (totalRevenue - totalExpenses);
    const monthlyBurn = monthlyExpenses;
    const runway = monthlyBurn > 0 ? Math.round(latestBalance / monthlyBurn) : 0;

    const revenueGrowth = lastMonthRevenue > 0 
      ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : 0;

    const monthlyProfit = monthlyRevenue - monthlyExpenses;
    const totalProfit = totalRevenue - totalExpenses;

    let status = 'No Data';
    if (monthlyRevenue > monthlyExpenses) status = 'Profitable';
    else if (revenueGrowth > 10) status = 'Growing';
    else if (Math.abs(monthlyRevenue - monthlyExpenses) < monthlyRevenue * 0.1) status = 'Break-even';
    else if (monthlyExpenses > 0) status = 'Burning';

    // Category breakdown
    const expensesByCategory = {};
    const incomeByCategory = {};
    
    thisMonthTxns.forEach(t => {
      if (t.type === 'debit') {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      } else {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      }
    });

    const recentTransactions = transactions.slice(0, 10);

    return {
      exists: true,
      data: {
        overview: {
          totalRevenue,
          totalExpenses,
          totalProfit,
          currentBalance: latestBalance,
          monthlyRevenue,
          monthlyExpenses,
          monthlyProfit,
          monthlyBurn,
          runway,
          revenueGrowth: parseFloat(revenueGrowth.toFixed(1)),
          status,
          transactionCount: transactions.length
        },
        categoryBreakdown: {
          expenses: expensesByCategory,
          income: incomeByCategory
        },
        recentTransactions,
        trends: {
          thisMonth: { revenue: monthlyRevenue, expenses: monthlyExpenses },
          lastMonth: { revenue: lastMonthRevenue, expenses: lastMonthExpenses }
        }
      }
    };
  } catch (error) {
    console.error('Error getting dashboard:', error.message);
    throw error;
  }
};

// =====================
// REPORTS GENERATION
// =====================

/**
 * Generate P&L Statement
 */
const generatePLStatement = async (userEmail, startDate, endDate) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) throw new Error('User not found');

    const start = new Date(startDate);
    const end = new Date(endDate);

    const transactions = await InfinityTransaction.find({
      userId: user._id,
      date: { $gte: start, $lte: end }
    }).sort({ date: 1 });

    const revenueByCategory = {};
    const expensesByCategory = {};
    let totalRevenue = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      if (t.type === 'credit') {
        revenueByCategory[t.category] = (revenueByCategory[t.category] || 0) + t.amount;
        totalRevenue += t.amount;
      } else {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        totalExpenses += t.amount;
      }
    });

    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const report = {
      type: 'pl',
      period: `${start.toISOString().split('T')[0]} to ${end.toISOString().split('T')[0]}`,
      revenue: { total: totalRevenue, breakdown: revenueByCategory },
      expenses: { total: totalExpenses, breakdown: expensesByCategory },
      netProfit,
      profitMargin: parseFloat(profitMargin.toFixed(2)),
      transactionCount: transactions.length,
      generatedAt: new Date()
    };

    await InfinityReport.create({
      userId: user._id,
      type: 'pl',
      startDate: start,
      endDate: end,
      data: report,
      generatedAt: new Date()
    });

    return { success: true, data: report };
  } catch (error) {
    console.error('Error generating P&L statement:', error.message);
    throw error;
  }
};

/**
 * Generate Cashflow Statement
 */
const generateCashflowStatement = async (userEmail, months = 6) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) throw new Error('User not found');

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

    const transactions = await InfinityTransaction.find({
      userId: user._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    const monthlyData = {};
    
    for (let i = 0; i < months; i++) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - months + 1 + i, 1);
      const monthKey = monthStart.toISOString().slice(0, 7);
      monthlyData[monthKey] = { inflow: 0, outflow: 0, net: 0, openingBalance: 0, closingBalance: 0 };
    }

    let runningBalance = 0;
    transactions.forEach(t => {
      const monthKey = new Date(t.date).toISOString().slice(0, 7);
      if (monthlyData[monthKey]) {
        if (t.type === 'credit') {
          monthlyData[monthKey].inflow += t.amount;
        } else {
          monthlyData[monthKey].outflow += t.amount;
        }
        monthlyData[monthKey].net = monthlyData[monthKey].inflow - monthlyData[monthKey].outflow;
      }
      runningBalance = t.balance || runningBalance + (t.type === 'credit' ? t.amount : -t.amount);
    });

    let previousBalance = 0;
    Object.keys(monthlyData).sort().forEach(month => {
      monthlyData[month].openingBalance = previousBalance;
      monthlyData[month].closingBalance = previousBalance + monthlyData[month].net;
      previousBalance = monthlyData[month].closingBalance;
    });

    const avgInflow = Object.values(monthlyData).reduce((sum, m) => sum + m.inflow, 0) / months;
    const avgOutflow = Object.values(monthlyData).reduce((sum, m) => sum + m.outflow, 0) / months;
    
    const forecast = [];
    let forecastBalance = previousBalance;
    for (let i = 1; i <= 3; i++) {
      const forecastMonth = new Date(now.getFullYear(), now.getMonth() + i, 1);
      forecastBalance += avgInflow - avgOutflow;
      forecast.push({
        month: forecastMonth.toISOString().slice(0, 7),
        projectedInflow: Math.round(avgInflow),
        projectedOutflow: Math.round(avgOutflow),
        projectedBalance: Math.round(forecastBalance)
      });
    }

    return {
      success: true,
      data: {
        type: 'cashflow',
        monthlyData,
        forecast,
        summary: {
          totalInflow: Object.values(monthlyData).reduce((sum, m) => sum + m.inflow, 0),
          totalOutflow: Object.values(monthlyData).reduce((sum, m) => sum + m.outflow, 0),
          currentBalance: previousBalance,
          avgMonthlyInflow: Math.round(avgInflow),
          avgMonthlyOutflow: Math.round(avgOutflow),
          runway: avgOutflow > 0 ? Math.round(previousBalance / avgOutflow) : 0
        },
        generatedAt: new Date()
      }
    };
  } catch (error) {
    console.error('Error generating cashflow statement:', error.message);
    throw error;
  }
};

/**
 * Generate Investor Report
 */
const generateInvestorReport = async (userEmail) => {
  try {
    const dashboardData = await getDashboard(userEmail);
    const cashflowData = await generateCashflowStatement(userEmail, 12);

    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const plData = await generatePLStatement(userEmail, yearStart, now);

    const user = await InfinityUser.findOne({ email: userEmail });

    return {
      success: true,
      data: {
        type: 'investor',
        company: user?.company || user?.name || 'N/A',
        generatedAt: new Date(),
        financialHighlights: {
          currentBalance: dashboardData.data?.overview?.currentBalance || 0,
          monthlyRevenue: dashboardData.data?.overview?.monthlyRevenue || 0,
          monthlyBurn: dashboardData.data?.overview?.monthlyBurn || 0,
          runway: dashboardData.data?.overview?.runway || 0,
          revenueGrowth: dashboardData.data?.overview?.revenueGrowth || 0,
          status: dashboardData.data?.overview?.status || 'No Data'
        },
        yearToDate: {
          revenue: plData.data?.revenue?.total || 0,
          expenses: plData.data?.expenses?.total || 0,
          netProfit: plData.data?.netProfit || 0,
          profitMargin: plData.data?.profitMargin || 0
        },
        cashflowSummary: cashflowData.data?.summary || {},
        forecast: cashflowData.data?.forecast || []
      }
    };
  } catch (error) {
    console.error('Error generating investor report:', error.message);
    throw error;
  }
};

// =====================
// GST MANAGEMENT
// =====================

/**
 * Calculate GST for a period
 */
const calculateGST = async (userEmail, period) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) throw new Error('User not found');

    const [year, month] = period.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const transactions = await InfinityTransaction.find({
      userId: user._id,
      date: { $gte: startDate, $lte: endDate }
    });

    let totalTaxableValue = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalGST = 0;

    const gstBreakdown = [];

    transactions.forEach(t => {
      // Estimate GST at 18% for all transactions
      const gstRate = 18;
      const taxableValue = t.amount / 1.18;
      const gstAmount = t.amount - taxableValue;
      
      totalTaxableValue += taxableValue;
      totalCGST += gstAmount / 2;
      totalSGST += gstAmount / 2;
      totalGST += gstAmount;

      gstBreakdown.push({
        date: t.date,
        description: t.description,
        type: t.type,
        taxableValue: Math.round(taxableValue),
        gstRate,
        cgst: Math.round(gstAmount / 2),
        sgst: Math.round(gstAmount / 2),
        totalGst: Math.round(gstAmount)
      });
    });

    return {
      success: true,
      data: {
        period,
        totalTaxableValue: Math.round(totalTaxableValue),
        igst: 0,
        cgst: Math.round(totalCGST),
        sgst: Math.round(totalSGST),
        totalTax: Math.round(totalGST),
        transactionCount: transactions.length,
        breakdown: gstBreakdown,
        dueDate: new Date(year, month, 20)
      }
    };
  } catch (error) {
    console.error('Error calculating GST:', error.message);
    throw error;
  }
};

// =====================
// CATEGORIES
// =====================

/**
 * Get user's categories
 */
const getCategories = async (userEmail) => {
  try {
    await getInfinityConnection();
    
    const user = await InfinityUser.findOne({ email: userEmail });
    if (!user) return { success: true, data: [] };

    const categories = await InfinityCategory.find({ userId: user._id });
    
    return { success: true, data: categories };
  } catch (error) {
    console.error('Error getting categories:', error.message);
    throw error;
  }
};

// Legacy function for backwards compatibility
const getTransactionStats = async (userEmail) => {
  const dashboard = await getDashboard(userEmail);
  if (!dashboard.exists) return { exists: false, data: null };
  if (dashboard.noData || !dashboard.data) return { exists: true, data: null, noStats: true };
  
  return {
    exists: true,
    data: {
      totalRevenue: dashboard.data.overview.totalRevenue,
      monthlyRevenue: dashboard.data.overview.monthlyRevenue,
      monthlyBurn: dashboard.data.overview.monthlyBurn,
      runway: dashboard.data.overview.runway,
      revenueGrowth: dashboard.data.overview.revenueGrowth,
      status: dashboard.data.overview.status,
      transactionCount: dashboard.data.overview.transactionCount
    }
  };
};

const fetchInfinityStats = async (userEmail) => {
  return getTransactionStats(userEmail);
};

/**
 * Format value to Lakhs for display
 */
const formatLakhs = (value) => {
  if (!value && value !== 0) return '₹0L';
  return `₹${(value / 100000).toFixed(1)}L`;
};

// =====================
// EXPORTS
// =====================

module.exports = {
  // Connection
  getInfinityConnection,
  
  // User Management
  registerOnInfinity,
  checkInfinityUser,
  generateInfinityToken,
  
  // Transactions
  addTransaction,
  getTransactions,
  processStatement,
  
  // Dashboard & Analytics
  getDashboard,
  getTransactionStats,
  fetchInfinityStats,
  
  // Reports
  generatePLStatement,
  generateCashflowStatement,
  generateInvestorReport,
  
  // GST
  calculateGST,
  
  // Categories
  getCategories,
  
  // Utilities
  formatLakhs
};
