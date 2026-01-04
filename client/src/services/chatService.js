import api from './api';

export const chatService = {
  // Get all chat bubbles
  getBubbles: async () => {
    const response = await api.get('/chat/bubbles');
    return response.data;
  },

  // Get saved chats
  getSavedChats: async () => {
    const response = await api.get('/chat/saved');
    return response.data;
  },

  // Create new bubble
  createBubble: async (data) => {
    const response = await api.post('/chat/bubbles', data);
    return response.data;
  },

  // Get single bubble
  getBubble: async (id) => {
    const response = await api.get(`/chat/bubbles/${id}`);
    return response.data;
  },

  // Send message
  sendMessage: async (bubbleId, message) => {
    const response = await api.post(`/chat/bubbles/${bubbleId}/message`, { message });
    return response.data;
  },

  // Toggle save
  toggleSave: async (bubbleId) => {
    const response = await api.put(`/chat/bubbles/${bubbleId}/save`);
    return response.data;
  },

  // Delete bubble
  deleteBubble: async (bubbleId) => {
    const response = await api.delete(`/chat/bubbles/${bubbleId}`);
    return response.data;
  },

  // Link related bubbles
  linkBubbles: async (bubbleId, relatedBubbleIds) => {
    const response = await api.put(`/chat/bubbles/${bubbleId}/relate`, { relatedBubbleIds });
    return response.data;
  },

  // Get AI suggestions
  getSuggestions: async () => {
    const response = await api.get('/chat/suggestions');
    return response.data;
  }
};

export default chatService;
