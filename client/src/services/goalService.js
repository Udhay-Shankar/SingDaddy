import api from './api';

export const goalService = {
  // Get all goals
  getGoals: async () => {
    const response = await api.get('/goals');
    return response.data;
  },

  // Create new goal
  createGoal: async (data) => {
    const response = await api.post('/goals', data);
    return response.data;
  },

  // Get single goal
  getGoal: async (id) => {
    const response = await api.get(`/goals/${id}`);
    return response.data;
  },

  // Update goal
  updateGoal: async (id, data) => {
    const response = await api.put(`/goals/${id}`, data);
    return response.data;
  },

  // Delete goal
  deleteGoal: async (id) => {
    const response = await api.delete(`/goals/${id}`);
    return response.data;
  },

  // Add action to goal
  addAction: async (goalId, data) => {
    const response = await api.post(`/goals/${goalId}/actions`, data);
    return response.data;
  },

  // Update action
  updateAction: async (goalId, actionId, data) => {
    const response = await api.put(`/goals/${goalId}/actions/${actionId}`, data);
    return response.data;
  },

  // Update milestone
  updateMilestone: async (goalId, milestoneId, data) => {
    const response = await api.put(`/goals/${goalId}/milestones/${milestoneId}`, data);
    return response.data;
  },

  // Regenerate suggestions
  regenerateSuggestions: async (goalId) => {
    const response = await api.post(`/goals/${goalId}/regenerate`);
    return response.data;
  }
};

export default goalService;
