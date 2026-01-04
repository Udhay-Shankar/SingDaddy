const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
  register,
  login,
  getMe,
  submitQuestionnaire,
  updateProfile,
  recalculateScores,
  getValuationReport,
  changePassword
} = require('../controllers/authController');

// Public routes
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], register);

router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.put('/questionnaire', protect, submitQuestionnaire);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/recalculate', protect, recalculateScores);
router.get('/valuation', protect, getValuationReport);

module.exports = router;
