const express = require('express');
const router = express.Router();
const { protect, checkQuestionnaire } = require('../middleware/auth');
const {
  getGoals,
  createGoal,
  getGoal,
  updateGoal,
  updateAction,
  addAction,
  updateMilestone,
  regenerateSuggestions,
  deleteGoal
} = require('../controllers/goalController');

// All routes are protected and require questionnaire
router.use(protect);
router.use(checkQuestionnaire);

router.route('/')
  .get(getGoals)
  .post(createGoal);

router.route('/:id')
  .get(getGoal)
  .put(updateGoal)
  .delete(deleteGoal);

router.post('/:id/actions', addAction);
router.put('/:id/actions/:actionId', updateAction);
router.put('/:id/milestones/:milestoneId', updateMilestone);
router.post('/:id/regenerate', regenerateSuggestions);

module.exports = router;
