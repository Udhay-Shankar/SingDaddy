import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { 
  FiArrowLeft, 
  FiSend, 
  FiBookmark,
  FiTrash2,
  FiMoreVertical,
  FiLink
} from 'react-icons/fi';
import '../styles/ChatView.css';

const ChatView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bubble, setBubble] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasAutoSentRef = useRef(false);

  useEffect(() => {
    hasAutoSentRef.current = false;
    fetchBubble();
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [bubble?.messages]);

  // Auto-send context message for new chats with context
  useEffect(() => {
    if (bubble && bubble.context && bubble.messages?.length === 0 && !sending && !hasAutoSentRef.current) {
      hasAutoSentRef.current = true;
      autoSendContextMessage(bubble.context);
    }
  }, [bubble]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchBubble = async () => {
    try {
      const response = await chatService.getBubble(id);
      setBubble(response.data);
    } catch (error) {
      toast.error('Failed to load chat');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const autoSendContextMessage = async (contextMessage) => {
    setSending(true);

    // Add user message optimistically
    setBubble(prev => ({
      ...prev,
      messages: [...prev.messages, { role: 'user', content: contextMessage, timestamp: new Date() }]
    }));

    try {
      const response = await chatService.sendMessage(id, contextMessage);
      setBubble(prev => ({
        ...prev,
        messages: [...prev.messages.slice(0, -1), response.data.userMessage, response.data.aiResponse]
      }));
    } catch (error) {
      toast.error('Failed to get AI response');
      setBubble(prev => ({
        ...prev,
        messages: prev.messages.slice(0, -1)
      }));
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    const userMessage = message;
    setMessage('');

    // Optimistic update
    setBubble(prev => ({
      ...prev,
      messages: [...prev.messages, { role: 'user', content: userMessage, timestamp: new Date() }]
    }));

    try {
      const response = await chatService.sendMessage(id, userMessage);
      setBubble(prev => ({
        ...prev,
        messages: [...prev.messages.slice(0, -1), response.data.userMessage, response.data.aiResponse]
      }));
    } catch (error) {
      toast.error('Failed to send message');
      // Revert optimistic update
      setBubble(prev => ({
        ...prev,
        messages: prev.messages.slice(0, -1)
      }));
      setMessage(userMessage);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleToggleSave = async () => {
    try {
      const response = await chatService.toggleSave(id);
      setBubble(response.data);
      toast.success(response.data.isSaved ? 'Chat saved!' : 'Chat unsaved');
    } catch (error) {
      toast.error('Failed to update chat');
    }
    setShowMenu(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this chat?')) return;
    
    try {
      await chatService.deleteBubble(id);
      toast.success('Chat deleted');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete chat');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="chat-view-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="chat-view">
      {/* Header */}
      <div className="chat-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <FiArrowLeft />
        </button>
        <div className="chat-info">
          <h1>{bubble?.title}</h1>
          {bubble?.description && <p>{bubble.description}</p>}
        </div>
        <div className="chat-actions">
          <button 
            className={`action-btn ${bubble?.isSaved ? 'active' : ''}`}
            onClick={handleToggleSave}
            title={bubble?.isSaved ? 'Unsave' : 'Save'}
          >
            <FiBookmark />
          </button>
          <div className="menu-container">
            <button className="action-btn" onClick={() => setShowMenu(!showMenu)}>
              <FiMoreVertical />
            </button>
            {showMenu && (
              <div className="dropdown-menu">
                <button onClick={handleToggleSave}>
                  <FiBookmark /> {bubble?.isSaved ? 'Unsave' : 'Save'} Chat
                </button>
                <button className="danger" onClick={handleDelete}>
                  <FiTrash2 /> Delete Chat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-container">
        {bubble?.messages?.length === 0 && !sending ? (
          <div className="empty-chat">
            <div className="empty-icon">💬</div>
            <h3>Start the conversation</h3>
            <p>Ask me anything about {bubble?.title?.toLowerCase() || 'your startup'}. I'm here to help!</p>
            <div className="starter-prompts">
              <button onClick={() => setMessage(`Analyze and give me detailed insights`)}>
                Analyze my startup
              </button>
              <button onClick={() => setMessage(`What are the key areas I should focus on?`)}>
                Key focus areas
              </button>
              <button onClick={() => setMessage(`Create a detailed action plan for me`)}>
                Create action plan
              </button>
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {bubble.messages.map((msg, index) => (
              <motion.div
                key={index}
                className={`message ${msg.role}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="message-avatar">
                  {msg.role === 'user' ? user?.name?.charAt(0)?.toUpperCase() : '✨'}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <span className="message-sender">
                      {msg.role === 'user' ? 'You' : 'Singularity'}
                    </span>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                  <div className="message-text">{msg.content}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        {sending && (
          <motion.div 
            className="message assistant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="message-avatar">✨</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form className="chat-input-container" onSubmit={handleSendMessage}>
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={sending}
        />
        <button 
          type="submit" 
          className="send-btn"
          disabled={!message.trim() || sending}
        >
          <FiSend />
        </button>
      </form>
    </div>
  );
};

export default ChatView;
