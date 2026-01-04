const User = require('../models/User');
const { validationResult } = require('express-validator');
const ScoringService = require('../services/scoringService');

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Submit questionnaire
// @route   PUT /api/auth/questionnaire
exports.submitQuestionnaire = async (req, res) => {
  try {
    const questionnaireData = req.body;

    // Calculate scores
    const scores = ScoringService.calculateAllScores(questionnaireData);
    
    // Calculate valuation
    const valuation = ScoringService.calculateValuation(questionnaireData, scores);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        questionnaire: questionnaireData,
        scores,
        valuation,
        questionnaireCompleted: true
      },
      { new: true }
    );

    // Generate insights
    const insights = ScoringService.generateInsights(questionnaireData, scores);

    res.status(200).json({
      success: true,
      data: user,
      insights
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Recalculate scores and valuation
// @route   POST /api/auth/recalculate
exports.recalculateScores = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.questionnaireCompleted) {
      return res.status(400).json({
        success: false,
        message: 'Please complete the questionnaire first'
      });
    }

    // Recalculate scores
    const scores = ScoringService.calculateAllScores(user.questionnaire);
    
    // Recalculate valuation
    const valuation = ScoringService.calculateValuation(user.questionnaire, scores);

    user.scores = scores;
    user.valuation = valuation;
    await user.save();

    // Generate insights
    const insights = ScoringService.generateInsights(user.questionnaire, scores);

    res.status(200).json({
      success: true,
      data: {
        scores,
        valuation,
        insights
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get valuation report
// @route   GET /api/auth/valuation
exports.getValuationReport = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.questionnaireCompleted) {
      return res.status(400).json({
        success: false,
        message: 'Please complete the questionnaire first'
      });
    }

    const insights = ScoringService.generateInsights(user.questionnaire, user.scores);

    res.status(200).json({
      success: true,
      data: {
        questionnaire: user.questionnaire,
        scores: user.scores,
        valuation: user.valuation,
        insights,
        formattedValuation: {
          estimated: ScoringService.formatIndianCurrency(user.valuation.estimatedValue),
          min: ScoringService.formatIndianCurrency(user.valuation.valuationRange.min),
          max: ScoringService.formatIndianCurrency(user.valuation.valuationRange.max)
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      preferences: req.body.preferences
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Change user password
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Set new password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Helper function to get token, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      questionnaireCompleted: user.questionnaireCompleted,
      questionnaire: user.questionnaire,
      scores: user.scores,
      valuation: user.valuation,
      preferences: user.preferences
    }
  });
};
