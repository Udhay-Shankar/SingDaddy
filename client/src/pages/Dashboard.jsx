import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { 
  FiSend,
  FiMessageCircle, 
  FiTrendingUp,
  FiDollarSign,
  FiUsers,
  FiTarget,
  FiShield,
  FiBarChart2,
  FiLayers,
  FiTrash2,
  FiClock,
  FiChevronRight
} from 'react-icons/fi';
import '../styles/Dashboard.css';

const categoryIcons = {
  general: FiMessageCircle,
  funding: FiDollarSign,
  product: FiLayers,
  marketing: FiTrendingUp,
  team: FiUsers,
  legal: FiShield,
  finance: FiBarChart2,
  strategy: FiTarget,
  custom: FiMessageCircle
};

const categoryColors = {
  general: '#6B7280',
  funding: '#10B981',
  product: '#3B82F6',
  marketing: '#F59E0B',
  team: '#8B5CF6',
  legal: '#EF4444',
  finance: '#14B8A6',
  strategy: '#EC4899',
  custom: '#6B7280'
};

const Dashboard = () => {
  const [bubbles, setBubbles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customMessage, setCustomMessage] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    fetchBubbles();
  }, []);

  const fetchBubbles = async () => {
    try {
      const response = await chatService.getBubbles();
      setBubbles(response.data);
    } catch (error) {
      toast.error('Failed to load chats');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBubble = async (bubbleData) => {
    try {
      const response = await chatService.createBubble(bubbleData);
      setBubbles([response.data, ...bubbles]);
      navigate(`/chat/${response.data._id}`);
    } catch (error) {
      toast.error('Failed to create chat');
    }
  };

  const handleBubbleClick = (bubble) => {
    navigate(`/chat/${bubble._id}`);
  };

  const handleDeleteBubble = async (e, bubbleId) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this chat?')) {
      try {
        await chatService.deleteBubble(bubbleId);
        setBubbles(bubbles.filter(b => b._id !== bubbleId));
        toast.success('Chat deleted successfully');
      } catch (error) {
        toast.error('Failed to delete chat');
      }
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleCreateBubble({
      title: suggestion.title,
      description: suggestion.description,
      category: suggestion.category,
      context: suggestion.context
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customMessage.trim()) return;
    
    handleCreateBubble({
      title: customMessage.trim(),
      category: 'general',
      context: customMessage.trim()
    });
    setCustomMessage('');
  };

  // Suggestion bubbles for founders
  const suggestionBubbles = [
    {
      id: 'today',
      title: 'What should I do today?',
      category: 'strategy',
      color: '#8B5CF6',
      context: `Based on my startup's current stage and situation, what are the top 5 things I should focus on today? Please prioritize tasks by impact and urgency, and explain why each task is important for my startup's growth.`
    },
    {
      id: 'weaknesses',
      title: 'Where do I suck at?',
      category: 'strategy',
      color: '#EF4444',
      context: `Analyze my startup's weaknesses honestly. Based on my questionnaire data, identify:\n1. Key areas where I'm underperforming\n2. Skills or resources I'm lacking\n3. Gaps in my business strategy\n4. What competitors might be doing better\n5. Specific recommendations to improve each weakness`
    },
    {
      id: 'gtm',
      title: 'What is my GTM strategy?',
      category: 'marketing',
      color: '#F59E0B',
      context: `Help me define or refine my Go-To-Market strategy. Include:\n1. Target customer segments and personas\n2. Value proposition for each segment\n3. Best channels to reach customers\n4. Pricing strategy recommendations\n5. Launch timeline and milestones\n6. Key metrics to track`
    },
    {
      id: 'government',
      title: 'Government schemes I can get?',
      category: 'funding',
      color: '#10B981',
      context: `Based on my startup profile, list all relevant Indian government schemes and incentives I can apply for. Include:\n1. Startup India benefits\n2. State-specific schemes\n3. Tax benefits and exemptions\n4. Grants and subsidies available\n5. Eligibility criteria for each\n6. Application process and deadlines`
    },
    {
      id: 'trending',
      title: 'What\'s trending in my field?',
      category: 'product',
      color: '#3B82F6',
      context: `Analyze the latest trends in my industry. Cover:\n1. Emerging technologies and innovations\n2. Market shifts and consumer behavior changes\n3. What successful competitors are doing\n4. Investment trends in this space\n5. Opportunities I should capitalize on\n6. Threats to watch out for`
    },
    {
      id: 'finance',
      title: 'How is my finance health?',
      category: 'finance',
      color: '#14B8A6',
      context: `Analyze my startup's financial health. Include:\n1. Current runway assessment\n2. Burn rate analysis\n3. Revenue metrics and growth\n4. Unit economics evaluation\n5. Cash flow recommendations\n6. Fundraising readiness score`
    },
    {
      id: 'marketing',
      title: 'How is my marketing?',
      category: 'marketing',
      color: '#EC4899',
      context: `Evaluate my marketing strategy and performance. Analyze:\n1. Current marketing channels effectiveness\n2. Customer acquisition cost analysis\n3. Brand positioning assessment\n4. Content and messaging recommendations\n5. Growth hacking opportunities\n6. Marketing budget optimization tips`
    },
    {
      id: 'valuation',
      title: 'What\'s my startup worth?',
      category: 'finance',
      color: '#6366F1',
      context: `Please analyze my startup and provide a detailed valuation report. Include:\n1. Current estimated valuation with range\n2. Step-by-step calculation methodology\n3. Key factors affecting the valuation\n4. Comparison with industry benchmarks\n5. What would increase my valuation\n6. Investor perspective on my startup`
    },
    {
      id: 'pitch',
      title: 'Help me with my pitch',
      category: 'funding',
      color: '#F97316',
      context: `Help me create a compelling investor pitch. Include:\n1. 30-second elevator pitch\n2. Problem-solution framework\n3. Market size and opportunity\n4. Business model explanation\n5. Traction and milestones\n6. Team highlights\n7. Ask and use of funds`
    },
    {
      id: 'hiring',
      title: 'Who should I hire next?',
      category: 'team',
      color: '#8B5CF6',
      context: `Based on my startup's current stage and needs, advise on hiring:\n1. Most critical role to fill right now\n2. Skills and experience to look for\n3. Whether to hire full-time or freelance\n4. Salary benchmarks for the role\n5. Where to find good candidates\n6. Interview questions to ask`
    }
  ];

  return (
    <div className="dashboard-chat">
      {/* Chat Interface */}
      <div className="chat-container">
        {/* AI Welcome Message */}
        <div className="chat-welcome">
          <div className="ai-avatar">
            <span>🚀</span>
          </div>
          <div className="welcome-content">
            <h1>Hey {user?.name?.split(' ')[0]}! 👋</h1>
            <p>I'm your AI co-founder. What would you like to explore today?</p>
          </div>
        </div>

        {/* Suggestion Bubbles */}
        <div className="suggestions-container">
          <div className="suggestions-bubbles">
            {suggestionBubbles.map((suggestion, index) => (
              <motion.button
                key={suggestion.id}
                className="suggestion-bubble"
                onClick={() => handleSuggestionClick(suggestion)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                style={{ 
                  '--bubble-color': suggestion.color,
                  '--bubble-bg': `${suggestion.color}15`
                }}
              >
                {suggestion.title}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Custom Input */}
        <form className="chat-input-container" onSubmit={handleCustomSubmit}>
          <div className="chat-input-wrapper">
            <input
              ref={inputRef}
              type="text"
              className="chat-input"
              placeholder="Or ask me anything about your startup..."
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
            />
            <button 
              type="submit" 
              className="send-button"
              disabled={!customMessage.trim()}
            >
              <FiSend />
            </button>
          </div>
        </form>
      </div>

      {/* Recent Conversations Sidebar */}
      {bubbles.length > 0 && (
        <div className="recent-chats-sidebar">
          <div className="sidebar-header">
            <FiClock />
            <h3>Recent Conversations</h3>
          </div>
          <div className="recent-chats-list">
            <AnimatePresence>
              {bubbles.slice(0, 8).map((bubble, index) => {
                const IconComponent = categoryIcons[bubble.category] || FiMessageCircle;
                return (
                  <motion.div
                    key={bubble._id}
                    className="recent-chat-item"
                    onClick={() => handleBubbleClick(bubble)}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                  >
                    <div 
                      className="recent-chat-icon"
                      style={{ 
                        backgroundColor: `${categoryColors[bubble.category]}20`, 
                        color: categoryColors[bubble.category] 
                      }}
                    >
                      <IconComponent size={14} />
                    </div>
                    <div className="recent-chat-content">
                      <span className="recent-chat-title">{bubble.title}</span>
                      <span className="recent-chat-meta">
                        {bubble.metadata?.totalMessages || 0} messages
                      </span>
                    </div>
                    <button 
                      className="recent-chat-delete"
                      onClick={(e) => handleDeleteBubble(e, bubble._id)}
                      title="Delete chat"
                    >
                      <FiTrash2 size={14} />
                    </button>
                    <FiChevronRight className="recent-chat-arrow" size={14} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {bubbles.length > 8 && (
              <button 
                className="view-all-chats"
                onClick={() => navigate('/saved-chats')}
              >
                View all {bubbles.length} conversations
              </button>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
