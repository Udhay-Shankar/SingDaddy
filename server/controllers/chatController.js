const ChatBubble = require('../models/ChatBubble');
const geminiService = require('../services/geminiService');

// @desc    Get all chat bubbles for user
// @route   GET /api/chat/bubbles
exports.getBubbles = async (req, res) => {
  try {
    const bubbles = await ChatBubble.find({ user: req.user.id, isActive: true })
      .sort({ 'metadata.lastActivity': -1 });

    res.status(200).json({
      success: true,
      count: bubbles.length,
      data: bubbles
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get saved chats
// @route   GET /api/chat/saved
exports.getSavedChats = async (req, res) => {
  try {
    const bubbles = await ChatBubble.find({ 
      user: req.user.id, 
      isSaved: true 
    }).sort({ 'metadata.lastActivity': -1 });

    res.status(200).json({
      success: true,
      count: bubbles.length,
      data: bubbles
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new chat bubble
// @route   POST /api/chat/bubbles
exports.createBubble = async (req, res) => {
  try {
    const { title, description, category, context } = req.body;

    const bubble = await ChatBubble.create({
      user: req.user.id,
      title,
      description,
      category: category || 'general',
      context: context || ''
    });

    res.status(201).json({
      success: true,
      data: bubble
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single chat bubble with messages
// @route   GET /api/chat/bubbles/:id
exports.getBubble = async (req, res) => {
  try {
    const bubble = await ChatBubble.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('relatedBubbles', 'title category context');

    if (!bubble) {
      return res.status(404).json({
        success: false,
        message: 'Chat bubble not found'
      });
    }

    res.status(200).json({
      success: true,
      data: bubble
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Send message in chat bubble
// @route   POST /api/chat/bubbles/:id/message
exports.sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    const bubble = await ChatBubble.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('relatedBubbles', 'title category context');

    if (!bubble) {
      return res.status(404).json({
        success: false,
        message: 'Chat bubble not found'
      });
    }

    // Add user message
    bubble.messages.push({
      role: 'user',
      content: message
    });

    // Get user context
    const userContext = req.user.questionnaire || {};

    // Check for cross-bubble context if there are related bubbles
    let contextAnalysis = null;
    if (bubble.relatedBubbles && bubble.relatedBubbles.length > 0) {
      contextAnalysis = await geminiService.analyzeContextConnection(
        bubble,
        bubble.relatedBubbles,
        message
      );
    }

    // Generate AI response
    const aiResponse = await geminiService.generateChatResponse(
      message,
      userContext,
      bubble.messages,
      bubble.context + (contextAnalysis ? `\n\nRelated Context: ${contextAnalysis}` : '')
    );

    // Add AI response
    bubble.messages.push({
      role: 'assistant',
      content: aiResponse
    });

    await bubble.save();

    res.status(200).json({
      success: true,
      data: {
        userMessage: bubble.messages[bubble.messages.length - 2],
        aiResponse: bubble.messages[bubble.messages.length - 1]
      }
    });
  } catch (error) {
    console.error('SendMessage Error:', error.message || error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

// @desc    Toggle save status of chat bubble
// @route   PUT /api/chat/bubbles/:id/save
exports.toggleSave = async (req, res) => {
  try {
    const bubble = await ChatBubble.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!bubble) {
      return res.status(404).json({
        success: false,
        message: 'Chat bubble not found'
      });
    }

    bubble.isSaved = !bubble.isSaved;
    await bubble.save();

    res.status(200).json({
      success: true,
      data: bubble
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete chat bubble
// @route   DELETE /api/chat/bubbles/:id
exports.deleteBubble = async (req, res) => {
  try {
    const bubble = await ChatBubble.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!bubble) {
      return res.status(404).json({
        success: false,
        message: 'Chat bubble not found'
      });
    }

    bubble.isActive = false;
    await bubble.save();

    res.status(200).json({
      success: true,
      message: 'Chat bubble deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Link related bubbles
// @route   PUT /api/chat/bubbles/:id/relate
exports.linkBubbles = async (req, res) => {
  try {
    const { relatedBubbleIds } = req.body;

    const bubble = await ChatBubble.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!bubble) {
      return res.status(404).json({
        success: false,
        message: 'Chat bubble not found'
      });
    }

    bubble.relatedBubbles = relatedBubbleIds;
    await bubble.save();

    res.status(200).json({
      success: true,
      data: bubble
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get AI suggestions for new chat bubbles
// @route   GET /api/chat/suggestions
exports.getSuggestions = async (req, res) => {
  try {
    const userContext = req.user.questionnaire || {};
    const suggestions = await geminiService.generateChatBubbleSuggestions(userContext);

    res.status(200).json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
