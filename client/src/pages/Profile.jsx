import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../services/api';
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiEdit2, 
  FiSave, 
  FiX, 
  FiChevronDown, 
  FiChevronUp,
  FiArrowLeft,
  FiCheck,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';
import '../styles/Profile.css';

// Question labels for display
const questionLabels = {
  productName: 'Product/Service Name',
  description: 'Product Description',
  businessCategory: 'Business Category',
  businessCategoryOther: 'Other Category',
  stateLocation: 'Business Location',
  productStage: 'Product Stage',
  mainCompetitors: 'Main Competitors',
  competitiveDifferentiation: 'Competitive Advantage',
  targetCustomerDescription: 'Target Customer',
  marketingType: 'Business Type',
  customerInterviews: 'Customer Interviews',
  totalInvestment: 'Total Investment',
  pricingModel: 'Pricing Model',
  hasPayingCustomers: 'Has Paying Customers',
  currentRevenue: 'Current Revenue',
  previousPeriodRevenue: 'Previous Period Revenue',
  totalCustomerCount: 'Total Customers',
  averageRevenuePerCustomer: 'Avg Revenue Per Customer',
  expectedFirstCustomerTimeline: 'First Customer Timeline',
  plannedPricing: 'Planned Pricing',
  pilotCustomers: 'Pilot Customers',
  monthlyBurnRate: 'Monthly Burn Rate',
  teamSize: 'Team Size',
  founderBackground: 'Founder Background',
  biggestChallenges: 'Biggest Challenges',
  customerAcquisitionStrategies: 'Acquisition Strategies',
  sixMonthGoal: 'Six Month Goal',
  fundingNeeded: 'Funding Needed',
  primaryBusinessRisks: 'Primary Risks'
};

// Section configuration
const questionSections = [
  {
    id: 'business',
    title: 'Business Foundation',
    icon: '🏢',
    fields: ['productName', 'description', 'businessCategory', 'businessCategoryOther', 'stateLocation', 'productStage', 'mainCompetitors', 'competitiveDifferentiation']
  },
  {
    id: 'market',
    title: 'Market Validation',
    icon: '📊',
    fields: ['targetCustomerDescription', 'marketingType', 'customerInterviews', 'totalInvestment', 'pricingModel', 'hasPayingCustomers']
  },
  {
    id: 'revenue',
    title: 'Revenue & Metrics',
    icon: '💰',
    fields: ['currentRevenue', 'previousPeriodRevenue', 'totalCustomerCount', 'averageRevenuePerCustomer', 'expectedFirstCustomerTimeline', 'plannedPricing', 'pilotCustomers', 'monthlyBurnRate']
  },
  {
    id: 'team',
    title: 'Team & Operations',
    icon: '👥',
    fields: ['teamSize', 'founderBackground', 'biggestChallenges']
  },
  {
    id: 'growth',
    title: 'Growth Strategy',
    icon: '🚀',
    fields: ['customerAcquisitionStrategies', 'sixMonthGoal', 'fundingNeeded']
  },
  {
    id: 'risk',
    title: 'Risk Assessment',
    icon: '⚠️',
    fields: ['primaryBusinessRisks']
  }
];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState(['business']);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  
  // Password change state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const questionnaire = user?.questionnaire || {};

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const formatValue = (key, value) => {
    if (value === null || value === undefined || value === '') return 'Not provided';
    
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(', ') : 'None selected';
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    if (typeof value === 'number') {
      if (key.toLowerCase().includes('revenue') || 
          key.toLowerCase().includes('investment') || 
          key.toLowerCase().includes('pricing') || 
          key.toLowerCase().includes('burn')) {
        return `₹${value.toLocaleString('en-IN')}`;
      }
      return value.toLocaleString('en-IN');
    }
    
    return value;
  };

  const startEditing = (field, currentValue) => {
    setEditingField(field);
    setEditValue(Array.isArray(currentValue) ? currentValue.join(', ') : currentValue || '');
  };

  const cancelEditing = () => {
    setEditingField(null);
    setEditValue('');
  };

  const saveField = async (field) => {
    try {
      setSaving(true);
      
      let valueToSave = editValue;
      
      // Handle array fields
      if (['businessCategory', 'founderBackground', 'biggestChallenges', 'customerAcquisitionStrategies', 'primaryBusinessRisks'].includes(field)) {
        valueToSave = editValue.split(',').map(v => v.trim()).filter(v => v);
      }
      
      // Handle number fields
      if (['totalInvestment', 'currentRevenue', 'previousPeriodRevenue', 'totalCustomerCount', 'averageRevenuePerCustomer', 'plannedPricing', 'pilotCustomers', 'monthlyBurnRate', 'teamSize'].includes(field)) {
        valueToSave = Number(editValue) || 0;
      }
      
      // Handle boolean
      if (field === 'hasPayingCustomers') {
        valueToSave = editValue.toLowerCase() === 'yes' || editValue.toLowerCase() === 'true';
      }

      const updatedQuestionnaire = {
        ...questionnaire,
        [field]: valueToSave
      };

      const response = await api.put('/auth/questionnaire', updatedQuestionnaire);
      
      if (response.data.success) {
        updateUser(response.data.data);
        toast.success('Answer updated successfully');
        setEditingField(null);
        setEditValue('');
      }
    } catch (error) {
      console.error('Error saving field:', error);
      toast.error(error.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setChangingPassword(true);
      const response = await api.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      if (response.data.success) {
        toast.success('Password changed successfully');
        setShowPasswordForm(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const goToQuestionnaire = () => {
    navigate('/edit-questionnaire');
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft />
          Back
        </button>
        <h1>My Profile</h1>
      </div>

      <div className="profile-content">
        {/* User Info Card */}
        <div className="profile-card user-info-card">
          <div className="user-avatar-large">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="user-info-content">
            <h2>{user?.name}</h2>
            <p className="user-email">
              <FiMail />
              {user?.email}
            </p>
            <p className="startup-name">
              {questionnaire.productName || 'Your Startup'}
            </p>
          </div>
        </div>

        {/* Change Password Section */}
        <div className="profile-card password-section">
          <div className="card-header" onClick={() => setShowPasswordForm(!showPasswordForm)}>
            <div className="header-left">
              <FiLock className="section-icon" />
              <h3>Change Password</h3>
            </div>
            {showPasswordForm ? <FiChevronUp /> : <FiChevronDown />}
          </div>
          
          {showPasswordForm && (
            <form className="password-form" onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>Current Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                    required
                  />
                  <button 
                    type="button" 
                    className="password-toggle"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Enter new password"
                    required
                    minLength={6}
                  />
                  <button 
                    type="button" 
                    className="password-toggle"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="Confirm new password"
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="save-password-btn"
                disabled={changingPassword}
              >
                {changingPassword ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          )}
        </div>

        {/* Questionnaire Answers */}
        <div className="profile-card answers-section">
          <div className="card-header-main">
            <h3>Your Questionnaire Answers</h3>
            <p className="edit-hint">Click on any answer to edit it</p>
          </div>

          {questionSections.map((section) => {
            const hasValues = section.fields.some(field => 
              questionnaire[field] !== undefined && questionnaire[field] !== null && questionnaire[field] !== ''
            );
            
            if (!hasValues) return null;

            return (
              <div key={section.id} className="answer-section">
                <div 
                  className="section-header" 
                  onClick={() => toggleSection(section.id)}
                >
                  <div className="section-title">
                    <span className="section-icon-emoji">{section.icon}</span>
                    <h4>{section.title}</h4>
                  </div>
                  {expandedSections.includes(section.id) ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {expandedSections.includes(section.id) && (
                  <div className="section-content">
                    {section.fields.map((field) => {
                      const value = questionnaire[field];
                      if (value === undefined || value === null || value === '') return null;

                      return (
                        <div key={field} className="answer-item">
                          <div className="answer-label">{questionLabels[field] || field}</div>
                          
                          {editingField === field ? (
                            <div className="answer-edit">
                              {Array.isArray(value) ? (
                                <textarea
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  placeholder="Enter comma-separated values"
                                  rows={2}
                                />
                              ) : typeof value === 'boolean' ? (
                                <select 
                                  value={editValue} 
                                  onChange={(e) => setEditValue(e.target.value)}
                                >
                                  <option value="true">Yes</option>
                                  <option value="false">No</option>
                                </select>
                              ) : typeof value === 'number' ? (
                                <input
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                />
                              ) : (
                                <textarea
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  rows={value.length > 100 ? 3 : 1}
                                />
                              )}
                              <div className="edit-actions">
                                <button 
                                  className="save-btn" 
                                  onClick={() => saveField(field)}
                                  disabled={saving}
                                >
                                  <FiCheck />
                                </button>
                                <button 
                                  className="cancel-btn" 
                                  onClick={cancelEditing}
                                  disabled={saving}
                                >
                                  <FiX />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div 
                              className="answer-value" 
                              onClick={() => startEditing(field, value)}
                            >
                              <span>{formatValue(field, value)}</span>
                              <FiEdit2 className="edit-icon" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Profile;
