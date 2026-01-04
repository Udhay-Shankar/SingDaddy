const mongoose = require('mongoose');

const ActionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  dueDate: Date,
  aiGenerated: {
    type: Boolean,
    default: false
  },
  completedAt: Date
});

const GoalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  targetDate: {
    type: Date,
    required: true
  },
  category: {
    type: String,
    enum: ['revenue', 'product', 'team', 'funding', 'market', 'operations', 'custom'],
    default: 'custom'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  suggestedActions: [ActionSchema],
  milestones: [{
    title: String,
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],
  notes: String,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Goal', GoalSchema);
