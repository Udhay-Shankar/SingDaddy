const Goal = require('../models/Goal');
const geminiService = require('../services/geminiService');

// @desc    Get all goals for user
// @route   GET /api/goals
exports.getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user.id, isActive: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      data: goals
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new goal
// @route   POST /api/goals
exports.createGoal = async (req, res) => {
  try {
    const { title, description, targetDate, category } = req.body;

    // Create goal first
    let goal = await Goal.create({
      user: req.user.id,
      title,
      description,
      targetDate: targetDate || new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // Default 6 months
      category: category || 'custom'
    });

    // Generate AI suggested actions
    try {
      const userContext = req.user.questionnaire || {};
      const suggestions = await geminiService.generateSuggestedActions(goal, userContext);
      
      if (suggestions.actions) {
        goal.suggestedActions = suggestions.actions.map(action => ({
          title: action.title,
          description: action.description,
          priority: action.priority || 'medium',
          status: 'pending',
          aiGenerated: true,
          dueDate: action.estimatedDays 
            ? new Date(Date.now() + action.estimatedDays * 24 * 60 * 60 * 1000)
            : null
        }));
      }

      if (suggestions.milestones) {
        goal.milestones = suggestions.milestones.map(m => ({
          title: m.title,
          completed: false
        }));
      }

      await goal.save();
    } catch (aiError) {
      console.error('AI suggestion error:', aiError);
      // Continue without AI suggestions
    }

    res.status(201).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single goal
// @route   GET /api/goals/:id
exports.getGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update goal
// @route   PUT /api/goals/:id
exports.updateGoal = async (req, res) => {
  try {
    let goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const { title, description, targetDate, category, progress, notes } = req.body;

    goal.title = title || goal.title;
    goal.description = description || goal.description;
    goal.targetDate = targetDate || goal.targetDate;
    goal.category = category || goal.category;
    goal.progress = progress !== undefined ? progress : goal.progress;
    goal.notes = notes || goal.notes;

    await goal.save();

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update action status
// @route   PUT /api/goals/:id/actions/:actionId
exports.updateAction = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const action = goal.suggestedActions.id(req.params.actionId);
    
    if (!action) {
      return res.status(404).json({
        success: false,
        message: 'Action not found'
      });
    }

    const { status, title, description, priority, dueDate } = req.body;

    if (status) {
      action.status = status;
      if (status === 'completed') {
        action.completedAt = new Date();
      }
    }
    if (title) action.title = title;
    if (description) action.description = description;
    if (priority) action.priority = priority;
    if (dueDate) action.dueDate = dueDate;

    // Recalculate progress
    const completedActions = goal.suggestedActions.filter(a => a.status === 'completed').length;
    goal.progress = Math.round((completedActions / goal.suggestedActions.length) * 100);

    await goal.save();

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add custom action to goal
// @route   POST /api/goals/:id/actions
exports.addAction = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const { title, description, priority, dueDate } = req.body;

    goal.suggestedActions.push({
      title,
      description,
      priority: priority || 'medium',
      status: 'pending',
      dueDate,
      aiGenerated: false
    });

    await goal.save();

    res.status(201).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update milestone status
// @route   PUT /api/goals/:id/milestones/:milestoneId
exports.updateMilestone = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const milestone = goal.milestones.id(req.params.milestoneId);
    
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    milestone.completed = req.body.completed;
    if (req.body.completed) {
      milestone.completedAt = new Date();
    }

    await goal.save();

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Regenerate AI suggestions for goal
// @route   POST /api/goals/:id/regenerate
exports.regenerateSuggestions = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const userContext = req.user.questionnaire || {};
    const suggestions = await geminiService.generateSuggestedActions(goal, userContext);

    if (suggestions.actions) {
      // Keep manual actions, replace AI-generated ones
      const manualActions = goal.suggestedActions.filter(a => !a.aiGenerated);
      const newAiActions = suggestions.actions.map(action => ({
        title: action.title,
        description: action.description,
        priority: action.priority || 'medium',
        status: 'pending',
        aiGenerated: true,
        dueDate: action.estimatedDays 
          ? new Date(Date.now() + action.estimatedDays * 24 * 60 * 60 * 1000)
          : null
      }));
      goal.suggestedActions = [...manualActions, ...newAiActions];
    }

    if (suggestions.milestones) {
      goal.milestones = suggestions.milestones.map(m => ({
        title: m.title,
        completed: false
      }));
    }

    await goal.save();

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete goal
// @route   DELETE /api/goals/:id
exports.deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    goal.isActive = false;
    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Goal deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
