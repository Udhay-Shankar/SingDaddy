import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../services/chatService';
import { toast } from 'react-toastify';
import {
  FiBookmark,
  FiMessageCircle,
  FiClock,
  FiTrash2
} from 'react-icons/fi';
import '../styles/SavedChats.css';

const SavedChats = () => {
  const [savedChats, setSavedChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSavedChats();
  }, []);

  const fetchSavedChats = async () => {
    try {
      const response = await chatService.getSavedChats();
      setSavedChats(response.data);
    } catch (error) {
      toast.error('Failed to load saved chats');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (e, chatId) => {
    e.stopPropagation();
    try {
      await chatService.toggleSave(chatId);
      setSavedChats(savedChats.filter(chat => chat._id !== chatId));
      toast.success('Chat removed from saved');
    } catch (error) {
      toast.error('Failed to unsave chat');
    }
  };

  const handleDelete = async (e, chatId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this chat?')) return;
    
    try {
      await chatService.deleteBubble(chatId);
      setSavedChats(savedChats.filter(chat => chat._id !== chatId));
      toast.success('Chat deleted');
    } catch (error) {
      toast.error('Failed to delete chat');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="saved-chats">
      <div className="page-header">
        <h1>Saved Chats</h1>
        <p>Your bookmarked conversations for quick access</p>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
        </div>
      ) : savedChats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FiBookmark />
          </div>
          <h3>No saved chats yet</h3>
          <p>Save important conversations by clicking the bookmark icon in any chat.</p>
        </div>
      ) : (
        <div className="saved-chats-list">
          <AnimatePresence>
            {savedChats.map((chat, index) => (
              <motion.div
                key={chat._id}
                className="saved-chat-card"
                onClick={() => navigate(`/chat/${chat._id}`)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="chat-icon">
                  <FiMessageCircle />
                </div>
                <div className="chat-details">
                  <h3>{chat.title}</h3>
                  {chat.description && <p className="chat-description">{chat.description}</p>}
                  <div className="chat-meta">
                    <span className="chat-category">{chat.category}</span>
                    <span className="chat-messages">
                      {chat.metadata?.totalMessages || 0} messages
                    </span>
                    <span className="chat-date">
                      <FiClock /> {formatDate(chat.metadata?.lastActivity || chat.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="chat-actions">
                  <button
                    className="action-btn unsave"
                    onClick={(e) => handleUnsave(e, chat._id)}
                    title="Remove from saved"
                  >
                    <FiBookmark />
                  </button>
                  <button
                    className="action-btn delete"
                    onClick={(e) => handleDelete(e, chat._id)}
                    title="Delete chat"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default SavedChats;
