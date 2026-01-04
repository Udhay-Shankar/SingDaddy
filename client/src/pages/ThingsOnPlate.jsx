import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { goalService } from '../services/goalService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FiPlus,
  FiTarget,
  FiCheckCircle,
  FiCircle,
  FiClock,
  FiRefreshCw,
  FiChevronDown,
  FiChevronUp,
  FiTrash2,
  FiEdit2
} from 'react-icons/fi';
import '../styles/ThingsOnPlate.css';

const ThingsOnPlate = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [expandedGoal, setExpandedGoal] = useState(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'custom',
    targetDate: ''
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await goalService.getGoals();
      setGoals(response.data);
      if (response.data.length > 0) {
        setExpandedGoal(response.data[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    if (!newGoal.title) {
      toast.error('Please enter a goal title');
      return;
    }

    try {
      const response = await goalService.createGoal({
        ...newGoal,
        targetDate: newGoal.targetDate || new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
      });
      setGoals([response.data, ...goals]);
      setExpandedGoal(response.data._id);
      setShowNewGoal(false);
      setNewGoal({ title: '', description: '', category: 'custom', targetDate: '' });
      toast.success('Goal created with AI-suggested actions!');
    } catch (error) {
      toast.error('Failed to create goal');
    }
  };

  const handleUpdateAction = async (goalId, actionId, status) => {
    try {
      const response = await goalService.updateAction(goalId, actionId, { status });
      setGoals(goals.map(g => g._id === goalId ? response.data : g));
    } catch (error) {
      toast.error('Failed to update action');
    }
  };

  const handleRegenerateSuggestions = async (goalId) => {
    try {
      const response = await goalService.regenerateSuggestions(goalId);
      setGoals(goals.map(g => g._id === goalId ? response.data : g));
      toast.success('Suggestions regenerated!');
    } catch (error) {
      toast.error('Failed to regenerate suggestions');
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    
    try {
      await goalService.deleteGoal(goalId);
      setGoals(goals.filter(g => g._id !== goalId));
      toast.success('Goal deleted');
    } catch (error) {
      toast.error('Failed to delete goal');
    }
  };

  const getTimeRemaining = (targetDate) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due today';
    if (days === 1) return '1 day left';
    if (days < 30) return `${days} days left`;
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''} left`;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--error)';
      case 'medium': return 'var(--warning)';
      case 'low': return 'var(--success)';
      default: return 'var(--gray-400)';
    }
  };

  const sixMonthGoal = user?.questionnaire?.sixMonthGoal;

  return (
    <div className="things-on-plate">
      <div className="page-header">
        <div>
          <h1>Things on My Plate</h1>
          <p>Track your goals and let AI suggest actions to achieve them</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowNewGoal(true)}>
          <FiPlus /> New Goal
        </button>
      </div>

      {/* 6-Month Goal Banner */}
      {sixMonthGoal && (
        <div className="six-month-banner">
          <div className="banner-icon">🎯</div>
          <div className="banner-content">
            <h3>Your 6-Month Goal</h3>
            <p>{sixMonthGoal}</p>
          </div>
        </div>
      )}

      {/* Goals List */}
      <div className="goals-container">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
          </div>
        ) : goals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No goals yet</h3>
            <p>Create your first goal and let AI suggest actionable steps to achieve it.</p>
            <button className="btn btn-primary" onClick={() => setShowNewGoal(true)}>
              <FiPlus /> Create Your First Goal
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {goals.map((goal) => (
              <motion.div
                key={goal._id}
                className={`goal-card ${expandedGoal === goal._id ? 'expanded' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div 
                  className="goal-header"
                  onClick={() => setExpandedGoal(expandedGoal === goal._id ? null : goal._id)}
                >
                  <div className="goal-icon">
                    <FiTarget />
                  </div>
                  <div className="goal-info">
                    <h3>{goal.title}</h3>
                    {goal.description && <p>{goal.description}</p>}
                    <div className="goal-meta">
                      <span className="goal-category">{goal.category}</span>
                      <span className="goal-time">
                        <FiClock /> {getTimeRemaining(goal.targetDate)}
                      </span>
                    </div>
                  </div>
                  <div className="goal-progress">
                    <div className="progress-ring">
                      <svg viewBox="0 0 36 36">
                        <path
                          className="progress-bg"
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="progress-fill"
                          strokeDasharray={`${goal.progress}, 100`}
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <span className="progress-text">{goal.progress}%</span>
                    </div>
                  </div>
                  <button className="expand-btn">
                    {expandedGoal === goal._id ? <FiChevronUp /> : <FiChevronDown />}
                  </button>
                </div>

                {expandedGoal === goal._id && (
                  <motion.div 
                    className="goal-content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                  >
                    {/* Milestones */}
                    {goal.milestones && goal.milestones.length > 0 && (
                      <div className="milestones-section">
                        <h4>Milestones</h4>
                        <div className="milestones-list">
                          {goal.milestones.map((milestone, idx) => (
                            <div 
                              key={idx}
                              className={`milestone-item ${milestone.completed ? 'completed' : ''}`}
                            >
                              {milestone.completed ? <FiCheckCircle /> : <FiCircle />}
                              <span>{milestone.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="actions-section">
                      <div className="actions-header">
                        <h4>Suggested Actions</h4>
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleRegenerateSuggestions(goal._id)}
                        >
                          <FiRefreshCw /> Regenerate
                        </button>
                      </div>
                      <div className="actions-list">
                        {goal.suggestedActions?.map((action) => (
                          <div 
                            key={action._id}
                            className={`action-item ${action.status}`}
                          >
                            <button
                              className="action-checkbox"
                              onClick={() => handleUpdateAction(
                                goal._id, 
                                action._id, 
                                action.status === 'completed' ? 'pending' : 'completed'
                              )}
                            >
                              {action.status === 'completed' ? (
                                <FiCheckCircle className="checked" />
                              ) : (
                                <FiCircle />
                              )}
                            </button>
                            <div className="action-content">
                              <div className="action-title">
                                <span 
                                  className="priority-dot"
                                  style={{ background: getPriorityColor(action.priority) }}
                                />
                                {action.title}
                                {action.aiGenerated && <span className="ai-badge">AI</span>}
                              </div>
                              {action.description && (
                                <p className="action-description">{action.description}</p>
                              )}
                            </div>
                            <select
                              className="status-select"
                              value={action.status}
                              onChange={(e) => handleUpdateAction(goal._id, action._id, e.target.value)}
                            >
                              <option value="pending">To Do</option>
                              <option value="in-progress">In Progress</option>
                              <option value="completed">Done</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Goal Actions */}
                    <div className="goal-actions">
                      <button 
                        className="btn btn-ghost danger"
                        onClick={() => handleDeleteGoal(goal._id)}
                      >
                        <FiTrash2 /> Delete Goal
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* New Goal Modal */}
      <AnimatePresence>
        {showNewGoal && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewGoal(false)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2>Create New Goal</h2>
              <p className="modal-subtitle">
                Set a goal and we'll use AI to suggest actionable steps to achieve it.
              </p>
              
              <div className="form-group">
                <label className="form-label">What do you want to achieve?</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="E.g., Launch MVP, Raise seed funding, Hire first engineer..."
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea
                  className="form-input"
                  placeholder="Add more details about your goal..."
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={newGoal.category}
                    onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                  >
                    <option value="revenue">Revenue</option>
                    <option value="product">Product</option>
                    <option value="team">Team</option>
                    <option value="funding">Funding</option>
                    <option value="market">Market</option>
                    <option value="operations">Operations</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Target Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newGoal.targetDate}
                    onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => setShowNewGoal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleCreateGoal}
                  disabled={!newGoal.title}
                >
                  Create Goal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThingsOnPlate;
