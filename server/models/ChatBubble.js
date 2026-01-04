const mongoose = require('mongoose');

const ChatBubbleSchema = new mongoose.Schema({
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
  category: {
    type: String,
    enum: ['general', 'funding', 'product', 'marketing', 'team', 'legal', 'finance', 'strategy', 'custom'],
    default: 'general'
  },
  context: {
    type: String,
    default: '' // Stores context about what this chat bubble is about
  },
  messages: [{
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  isSaved: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  relatedBubbles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatBubble'
  }],
  metadata: {
    totalMessages: {
      type: Number,
      default: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Update metadata before save
ChatBubbleSchema.pre('save', function(next) {
  this.metadata.totalMessages = this.messages.length;
  this.metadata.lastActivity = Date.now();
  next();
});

module.exports = mongoose.model('ChatBubble', ChatBubbleSchema);
