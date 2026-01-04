import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiArrowRight, FiArrowLeft, FiCheck, FiUpload, FiX } from 'react-icons/fi';
import '../styles/Questionnaire.css';

// Indian States for dropdown
const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi NCR', 'Chandigarh', 'Puducherry', 'Jammu & Kashmir', 'Ladakh'
];

// Question sections configuration
const sections = [
  { id: 1, title: 'Business Foundation', icon: '🏢', questions: 7 },
  { id: 2, title: 'Market Validation', icon: '📊', questions: 5 },
  { id: 3, title: 'Revenue & Metrics', icon: '💰', questions: 4 },
  { id: 4, title: 'Team & Operations', icon: '👥', questions: 3 },
  { id: 5, title: 'Growth Strategy', icon: '🚀', questions: 3 },
  { id: 6, title: 'Risk Assessment', icon: '⚠️', questions: 1 }
];

// All questions configuration
const allQuestions = [
  // SECTION 1: Business Foundation (7 Questions)
  {
    id: 'productName',
    section: 1,
    label: 'What is your product/service name?',
    type: 'text',
    placeholder: 'Enter your product or service name',
    required: true
  },
  {
    id: 'companyLogo',
    section: 1,
    label: 'Upload your company logo (optional)',
    type: 'file',
    accept: 'image/*',
    required: false
  },
  {
    id: 'description',
    section: 1,
    label: 'Describe your product/service',
    subtitle: 'What does it do and what problem does it solve?',
    type: 'textarea',
    placeholder: 'Explain your product/service, the problem it solves, and how it benefits customers...',
    required: true
  },
  {
    id: 'businessCategory',
    section: 1,
    label: 'Select your business category',
    subtitle: 'Choose all that apply',
    type: 'multiselect',
    options: ['SaaS', 'Mobile App', 'E-commerce', 'AI/ML', 'Hardware', 'Marketplace', 'Consulting', 'FMCG', 'FinTech', 'HealthTech', 'Other'],
    required: true
  },
  {
    id: 'businessCategoryOther',
    section: 1,
    label: 'Specify your business category',
    type: 'text',
    placeholder: 'Enter your business category',
    conditional: { field: 'businessCategory', includes: 'Other' },
    required: false
  },
  {
    id: 'stateLocation',
    section: 1,
    label: 'Where is your business located?',
    type: 'dropdown',
    options: indianStates,
    placeholder: 'Select state/location',
    required: true
  },
  {
    id: 'productStage',
    section: 1,
    label: 'What stage is your product at?',
    type: 'select',
    options: [
      { value: 'Idea', label: 'Idea - Still conceptualizing' },
      { value: 'MVP', label: 'MVP - Minimum Viable Product built' },
      { value: 'Beta', label: 'Beta - Testing with early users' },
      { value: 'Launched', label: 'Launched - Live in market' },
      { value: 'Growing', label: 'Growing - Scaling operations' },
      { value: 'Established', label: 'Established - Mature business' }
    ],
    required: true
  },
  {
    id: 'mainCompetitors',
    section: 1,
    label: 'Who are your main competitors?',
    type: 'text',
    placeholder: 'List 2-3 competitors or type "None" if no direct competitors',
    required: true
  },
  {
    id: 'competitiveDifferentiation',
    section: 1,
    label: 'What makes you different from competitors?',
    subtitle: 'Your unique value proposition',
    type: 'textarea',
    placeholder: 'Explain your competitive advantage, unique features, or why customers would choose you...',
    required: true
  },

  // SECTION 2: Market Validation (5 Questions)
  {
    id: 'targetCustomerDescription',
    section: 2,
    label: 'Describe your target customer',
    subtitle: 'Demographics, pain points, and behavior',
    type: 'textarea',
    placeholder: 'Who is your ideal customer? What are their demographics, pain points, and buying behavior?',
    required: true
  },
  {
    id: 'marketingType',
    section: 2,
    label: 'What type of marketing is your business?',
    type: 'select',
    options: [
      { value: 'B2C', label: 'B2C - Business to Consumer' },
      { value: 'B2B', label: 'B2B - Business to Business' },
      { value: 'B2G', label: 'B2G - Business to Government' },
      { value: 'C2C', label: 'C2C - Consumer to Consumer' }
    ],
    required: true
  },
  {
    id: 'customerInterviews',
    section: 2,
    label: 'How many customer interviews have you completed?',
    type: 'select',
    options: [
      { value: '0', label: '0 - Not yet started' },
      { value: '1-5', label: '1-5 interviews' },
      { value: '6-20', label: '6-20 interviews' },
      { value: '21-50', label: '21-50 interviews' },
      { value: '50+', label: '50+ interviews' }
    ],
    required: true
  },
  {
    id: 'totalInvestment',
    section: 2,
    label: 'Total investment received till date (INR)',
    subtitle: 'Enter 0 if bootstrapped',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true
  },
  {
    id: 'pricingModel',
    section: 2,
    label: 'What is your pricing model?',
    type: 'select',
    options: [
      { value: 'Monthly Recurring', label: 'Monthly Recurring (MRR)' },
      { value: 'Quarterly Recurring', label: 'Quarterly Recurring' },
      { value: 'Yearly Recurring', label: 'Yearly Recurring (ARR)' },
      { value: 'One-time Payment', label: 'One-time Payment' },
      { value: 'Freemium', label: 'Freemium' },
      { value: 'Usage-based', label: 'Usage-based' },
      { value: 'Hybrid', label: 'Hybrid' }
    ],
    required: true
  },
  {
    id: 'hasPayingCustomers',
    section: 2,
    label: 'Do you have paying customers?',
    subtitle: 'This determines the next set of questions',
    type: 'boolean',
    required: true,
    branchPoint: true
  },

  // SECTION 3A: Revenue Metrics (If hasPayingCustomers = true)
  {
    id: 'currentRevenue',
    section: 3,
    label: 'Current recurring revenue (INR)',
    subtitle: 'Based on your pricing model (MRR/QRR/ARR)',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true,
    branch: 'revenue'
  },
  {
    id: 'previousPeriodRevenue',
    section: 3,
    label: 'Previous period revenue (INR)',
    subtitle: 'For calculating growth rate',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true,
    branch: 'revenue'
  },
  {
    id: 'totalCustomerCount',
    section: 3,
    label: 'Total paying customer count',
    type: 'number',
    placeholder: '0',
    required: true,
    branch: 'revenue'
  },
  {
    id: 'averageRevenuePerCustomer',
    section: 3,
    label: 'Average revenue per customer (ARPC)',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true,
    branch: 'revenue'
  },

  // SECTION 3B: Pre-Revenue Planning (If hasPayingCustomers = false)
  {
    id: 'expectedFirstCustomerTimeline',
    section: 3,
    label: 'When do you expect your first paying customer?',
    type: 'select',
    options: [
      { value: 'Already have some', label: 'Already have some interest' },
      { value: '<1 month', label: 'Within 1 month' },
      { value: '1-3 months', label: '1-3 months' },
      { value: '3-6 months', label: '3-6 months' },
      { value: '6+ months', label: '6+ months' },
      { value: 'Uncertain', label: 'Uncertain' }
    ],
    required: true,
    branch: 'prerevenue'
  },
  {
    id: 'plannedPricing',
    section: 3,
    label: 'Planned pricing per customer (monthly)',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true,
    branch: 'prerevenue'
  },
  {
    id: 'pilotCustomers',
    section: 3,
    label: 'Number of pilot customers / beta users',
    subtitle: 'Free users or testers',
    type: 'number',
    placeholder: '0',
    required: true,
    branch: 'prerevenue'
  },
  {
    id: 'monthlyBurnRate',
    section: 3,
    label: 'Monthly expenses / burn rate (INR)',
    type: 'number',
    placeholder: '0',
    prefix: '₹',
    required: true,
    branch: 'prerevenue'
  },

  // SECTION 4: Team & Operations (3 Questions)
  {
    id: 'teamSize',
    section: 4,
    label: 'Total team size (including founders)',
    type: 'number',
    placeholder: '1',
    required: true
  },
  {
    id: 'founderBackground',
    section: 4,
    label: 'Founder(s) background',
    subtitle: 'Select all that apply',
    type: 'multiselect',
    options: ['Technical', 'Business', 'Industry Expert', 'Previous Startup', 'Finance', 'Marketing', 'Design', 'Operations', 'Other'],
    required: true
  },
  {
    id: 'biggestChallenges',
    section: 4,
    label: 'What are your biggest current challenges?',
    subtitle: 'Select all that apply',
    type: 'multiselect',
    options: ['Finding Customers', 'Product Development', 'Raising Funding', 'Hiring Team', 'Competition', 'Regulations', 'Technology', 'Cash Flow', 'Other'],
    required: true
  },

  // SECTION 5: Growth Strategy (3 Questions)
  {
    id: 'customerAcquisitionStrategies',
    section: 5,
    label: 'How do you plan to acquire customers?',
    subtitle: 'Select all strategies you use or plan to use',
    type: 'multiselect',
    options: ['Online Marketing/Ads', 'Direct Sales', 'Word of Mouth', 'Partnerships', 'App Stores', 'Social Media', 'Content Marketing', 'SEO', 'Events/Conferences', 'Other'],
    required: true
  },
  {
    id: 'sixMonthGoal',
    section: 5,
    label: 'What is your primary goal for the next 6 months?',
    type: 'textarea',
    placeholder: 'E.g., Launch MVP, reach 100 customers, raise seed funding, achieve ₹10L MRR...',
    required: true
  },
  {
    id: 'fundingNeeded',
    section: 5,
    label: 'How much funding do you need to achieve your goals?',
    type: 'select',
    options: [
      { value: '<₹10L', label: 'Less than ₹10 Lakhs' },
      { value: '₹10-25L', label: '₹10-25 Lakhs' },
      { value: '₹25-50L', label: '₹25-50 Lakhs' },
      { value: '₹50L-₹1Cr', label: '₹50 Lakhs - ₹1 Crore' },
      { value: '₹1-5Cr', label: '₹1-5 Crores' },
      { value: '>₹5Cr', label: 'More than ₹5 Crores' }
    ],
    required: true
  },

  // SECTION 6: Risk Assessment (1 Question)
  {
    id: 'primaryBusinessRisks',
    section: 6,
    label: 'What are the primary risks to your business?',
    subtitle: 'Select all that apply',
    type: 'multiselect',
    options: ['Competition', 'Market Demand', 'Funding', 'Technical Challenges', 'Regulatory Issues', 'Key Person Dependency', 'Economic Conditions', 'Supply Chain', 'Other'],
    required: true
  }
];

const Questionnaire = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const { submitQuestionnaire, user } = useAuth();
  const navigate = useNavigate();

  // Get questions for current section with branch logic
  const getVisibleQuestions = () => {
    return allQuestions.filter(q => {
      // Check section
      if (q.section !== currentSection) return false;
      
      // Check conditional display
      if (q.conditional) {
        const fieldValue = answers[q.conditional.field];
        if (q.conditional.includes) {
          if (!fieldValue || !fieldValue.includes(q.conditional.includes)) return false;
        }
      }
      
      // Check branch logic for section 3
      if (currentSection === 3) {
        if (q.branch === 'revenue' && !answers.hasPayingCustomers) return false;
        if (q.branch === 'prerevenue' && answers.hasPayingCustomers) return false;
      }
      
      return true;
    });
  };

  const visibleQuestions = getVisibleQuestions();
  const totalSections = sections.length;
  const progress = (currentSection / totalSections) * 100;

  const handleAnswer = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleMultiSelect = (questionId, value, max = Infinity) => {
    const current = answers[questionId] || [];
    if (current.includes(value)) {
      handleAnswer(questionId, current.filter(v => v !== value));
    } else if (current.length < max) {
      handleAnswer(questionId, [...current, value]);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        handleAnswer('companyLogo', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setLogoPreview(null);
    handleAnswer('companyLogo', null);
  };

  const validateSection = () => {
    for (const question of visibleQuestions) {
      if (question.required) {
        const value = answers[question.id];
        if (value === undefined || value === null || value === '' || 
            (Array.isArray(value) && value.length === 0)) {
          toast.error(`Please answer: ${question.label}`);
          return false;
        }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateSection()) return;
    
    if (currentSection < totalSections) {
      setCurrentSection(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (currentSection > 1) {
      setCurrentSection(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = async () => {
    if (!validateSection()) return;
    
    setLoading(true);
    try {
      await submitQuestionnaire(answers);
      toast.success('Profile setup complete! Calculating your scores...');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (question) => {
    switch (question.type) {
      case 'text':
        return (
          <input
            type="text"
            className="form-input questionnaire-input"
            placeholder={question.placeholder}
            value={answers[question.id] || ''}
            onChange={(e) => handleAnswer(question.id, e.target.value)}
          />
        );
      
      case 'textarea':
        return (
          <textarea
            className="form-input questionnaire-textarea"
            placeholder={question.placeholder}
            value={answers[question.id] || ''}
            onChange={(e) => handleAnswer(question.id, e.target.value)}
            rows={4}
          />
        );
      
      case 'number':
        return (
          <div className="number-input-wrapper">
            {question.prefix && <span className="input-prefix">{question.prefix}</span>}
            <input
              type="number"
              className={`form-input questionnaire-input ${question.prefix ? 'has-prefix' : ''}`}
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswer(question.id, parseFloat(e.target.value) || 0)}
              min="0"
            />
          </div>
        );
      
      case 'file':
        return (
          <div className="file-upload-wrapper">
            {logoPreview ? (
              <div className="logo-preview">
                <img src={logoPreview} alt="Logo preview" />
                <button className="remove-logo" onClick={removeLogo}>
                  <FiX />
                </button>
              </div>
            ) : (
              <label className="file-upload-label">
                <FiUpload />
                <span>Click to upload logo</span>
                <input
                  type="file"
                  accept={question.accept}
                  onChange={handleFileUpload}
                  hidden
                />
              </label>
            )}
          </div>
        );
      
      case 'dropdown':
        return (
          <select
            className="form-select questionnaire-select"
            value={answers[question.id] || ''}
            onChange={(e) => handleAnswer(question.id, e.target.value)}
          >
            <option value="">{question.placeholder || 'Select an option'}</option>
            {question.options.map((option, idx) => (
              <option key={idx} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'select':
        return (
          <div className="option-grid">
            {question.options.map((option, idx) => {
              const value = typeof option === 'object' ? option.value : option;
              const label = typeof option === 'object' ? option.label : option;
              const isSelected = answers[question.id] === value;
              
              return (
                <button
                  key={idx}
                  className={`option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleAnswer(question.id, value)}
                  type="button"
                >
                  {isSelected && <FiCheck className="option-check" />}
                  {label}
                </button>
              );
            })}
          </div>
        );
      
      case 'multiselect':
        const selected = answers[question.id] || [];
        return (
          <div className="option-grid multi">
            {question.options.map((option, idx) => {
              const isSelected = selected.includes(option);
              
              return (
                <button
                  key={idx}
                  className={`option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleMultiSelect(question.id, option)}
                  type="button"
                >
                  {isSelected && <FiCheck className="option-check" />}
                  {option}
                </button>
              );
            })}
          </div>
        );
      
      case 'boolean':
        return (
          <div className="boolean-options">
            <button
              className={`boolean-btn ${answers[question.id] === true ? 'selected yes' : ''}`}
              onClick={() => handleAnswer(question.id, true)}
              type="button"
            >
              <span className="boolean-icon">✓</span>
              Yes
            </button>
            <button
              className={`boolean-btn ${answers[question.id] === false ? 'selected no' : ''}`}
              onClick={() => handleAnswer(question.id, false)}
              type="button"
            >
              <span className="boolean-icon">✗</span>
              No
            </button>
          </div>
        );
      
      default:
        return null;
    }
  };

  const currentSectionData = sections.find(s => s.id === currentSection);

  return (
    <div className="questionnaire-container">
      <div className="questionnaire-card">
        <div className="questionnaire-header">
          <img src="/images/logo.svg" alt="Singularity" className="questionnaire-logo" />
          
          {/* Section Progress */}
          <div className="section-progress">
            {sections.map((section, idx) => (
              <div 
                key={section.id}
                className={`section-dot ${currentSection === section.id ? 'active' : ''} ${currentSection > section.id ? 'completed' : ''}`}
                title={section.title}
              >
                {currentSection > section.id ? <FiCheck /> : idx + 1}
              </div>
            ))}
          </div>
          
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">
              Section {currentSection} of {totalSections}
            </span>
          </div>
        </div>

        <div className="questionnaire-content">
          {/* Section Title */}
          <div className="section-title">
            <span className="section-icon">{currentSectionData?.icon}</span>
            <h2>{currentSectionData?.title}</h2>
          </div>

          {/* Branch indicator for Section 3 */}
          {currentSection === 3 && (
            <div className={`branch-indicator ${answers.hasPayingCustomers ? 'revenue' : 'prerevenue'}`}>
              {answers.hasPayingCustomers 
                ? '📈 Revenue Metrics Path'
                : '🌱 Pre-Revenue Planning Path'
              }
            </div>
          )}

          {/* Questions */}
          <div className="questions-list">
            {visibleQuestions.map((question, idx) => (
              <div key={question.id} className="question-item">
                <label className="question-label">
                  {question.label}
                  {question.required && <span className="required">*</span>}
                </label>
                {question.subtitle && (
                  <p className="question-subtitle">{question.subtitle}</p>
                )}
                {renderInput(question)}
              </div>
            ))}
          </div>
        </div>

        <div className="questionnaire-footer">
          {currentSection > 1 && (
            <button className="btn btn-secondary" onClick={handleBack}>
              <FiArrowLeft /> Back
            </button>
          )}
          
          {currentSection < totalSections ? (
            <button className="btn btn-primary" onClick={handleNext}>
              Continue <FiArrowRight />
            </button>
          ) : (
            <button 
              className="btn btn-primary btn-submit" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : 'Complete & Get Valuation'}
            </button>
          )}
        </div>
      </div>

      <div className="questionnaire-info">
        <h3>Hi {user?.name}! 👋</h3>
        <p>Let's understand your startup better. This comprehensive assessment will:</p>
        <ul className="info-list">
          <li>📊 Calculate your startup's health scores</li>
          <li>💰 Estimate your company valuation</li>
          <li>🎯 Identify key areas for improvement</li>
          <li>🤖 Personalize AI recommendations</li>
        </ul>
        <div className="section-preview">
          <h4>Sections:</h4>
          {sections.map(section => (
            <div 
              key={section.id}
              className={`preview-item ${currentSection === section.id ? 'current' : ''} ${currentSection > section.id ? 'done' : ''}`}
            >
              <span>{section.icon}</span>
              <span>{section.title}</span>
              {currentSection > section.id && <FiCheck className="done-icon" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Questionnaire;
