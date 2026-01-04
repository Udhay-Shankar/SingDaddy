const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false
  },
  name: {
    type: String,
    required: [true, 'Please provide a name']
  },
  questionnaireCompleted: {
    type: Boolean,
    default: false
  },
  questionnaire: {
    // SECTION 1: Business Foundation (7 Questions)
    productName: String,
    companyLogo: String, // URL or base64
    description: String,
    businessCategory: [String], // Multi-select: SaaS, Mobile App, E-commerce, AI/ML, Hardware, Marketplace, Consulting, FMCG, Other
    businessCategoryOther: String, // If "Other" selected
    stateLocation: String,
    productStage: String, // Idea, MVP, Beta, Launched, Growing, Established
    mainCompetitors: String,
    competitiveDifferentiation: String,

    // SECTION 2: Market Validation (5 Questions)
    targetCustomerDescription: String,
    marketingType: String, // B2C, B2B, B2G, C2C
    customerInterviews: String, // 0, 1-5, 6-20, 21-50, 50+
    totalInvestment: Number, // INR
    pricingModel: String, // Monthly Recurring, Quarterly Recurring, Yearly Recurring, One-time Payment, Freemium, Usage-based, Hybrid
    hasPayingCustomers: Boolean, // BRANCH POINT

    // SECTION 3A: Revenue Metrics (If hasPayingCustomers = true)
    currentRevenue: Number, // MRR/QRR/ARR based on pricing model
    previousPeriodRevenue: Number,
    totalCustomerCount: Number,
    averageRevenuePerCustomer: Number,

    // SECTION 3B: Pre-Revenue Planning (If hasPayingCustomers = false)
    expectedFirstCustomerTimeline: String, // Already have some, <1 month, 1-3 months, 3-6 months, 6+ months, Uncertain
    plannedPricing: Number,
    pilotCustomers: Number,
    monthlyBurnRate: Number,

    // SECTION 4: Team & Operations (3 Questions)
    teamSize: Number,
    founderBackground: [String], // Technical, Business, Industry Expert, Previous Startup, Finance, Marketing, Other
    biggestChallenges: [String], // Customers, Product, Funding, Team, Competition, Regulations, Tech, Other

    // SECTION 5: Growth Strategy (3 Questions)
    customerAcquisitionStrategies: [String], // Online marketing, Direct sales, Word of mouth, Partnerships, App stores, Social media, Other
    sixMonthGoal: String,
    fundingNeeded: String, // <₹10L, ₹10-25L, ₹25-50L, ₹50L-₹1Cr, ₹1-5Cr, >₹5Cr

    // SECTION 6: Risk Assessment (1 Question)
    primaryBusinessRisks: [String] // Competition, No demand, Funding, Technical, Regulatory, Key person, Economic, Other
  },
  // Calculated Scores (1-5 Scale)
  scores: {
    team: { type: Number, min: 1, max: 5, default: null },
    product: { type: Number, min: 1, max: 5, default: null },
    market: { type: Number, min: 1, max: 5, default: null },
    sales: { type: Number, min: 1, max: 5, default: null },
    financing: { type: Number, min: 1, max: 5, default: null },
    competitive: { type: Number, min: 1, max: 5, default: null },
    overall: { type: Number, min: 1, max: 5, default: null }
  },
  // Valuation Data
  valuation: {
    estimatedValue: Number,
    valuationMethod: String,
    valuationRange: {
      min: Number,
      max: Number
    },
    revenueMultiple: Number,
    calculatedAt: Date
  },
  preferences: {
    theme: {
      type: String,
      default: 'light'
    },
    notifications: {
      type: Boolean,
      default: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password before save
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
