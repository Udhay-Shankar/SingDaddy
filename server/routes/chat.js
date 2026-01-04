const express = require('express');
const router = express.Router();
const { protect, checkQuestionnaire } = require('../middleware/auth');
const {
  getBubbles,
  getSavedChats,
  createBubble,
  getBubble,
  sendMessage,
  toggleSave,
  deleteBubble,
  linkBubbles,
  getSuggestions
} = require('../controllers/chatController');

// All routes are protected
router.use(protect);

// Get AI suggestions for chat bubbles
router.get('/suggestions', checkQuestionnaire, getSuggestions);

// Get saved chats
router.get('/saved', getSavedChats);

// Chat bubble routes
router.route('/bubbles')
  .get(getBubbles)
  .post(createBubble);

router.route('/bubbles/:id')
  .get(getBubble)
  .delete(deleteBubble);

router.post('/bubbles/:id/message', checkQuestionnaire, sendMessage);
router.put('/bubbles/:id/save', toggleSave);
router.put('/bubbles/:id/relate', linkBubbles);

module.exports = router;
