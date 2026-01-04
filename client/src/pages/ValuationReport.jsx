import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FiRefreshCw, FiTrendingUp, FiUsers, FiPackage, FiTarget, FiDollarSign, FiShield, FiBarChart2, FiArrowRight, FiDownload } from 'react-icons/fi';
import '../styles/ValuationReport.css';

const scoreIcons = {
  team: FiUsers,
  product: FiPackage,
  market: FiTarget,
  sales: FiTrendingUp,
  financing: FiDollarSign,
  competitive: FiShield
};

const scoreLabels = {
  team: 'Team Score',
  product: 'Product Score',
  market: 'Market Score',
  sales: 'Sales Score',
  financing: 'Financing Score',
  competitive: 'Competitive Score'
};

const scoreDescriptions = {
  team: 'Founder background, team size, and expertise',
  product: 'Product stage and development progress',
  market: 'Customer validation and market research',
  sales: 'Revenue metrics and customer acquisition',
  financing: 'Funding received and financial planning',
  competitive: 'Market positioning and differentiation'
};

const getScoreColor = (score) => {
  if (score >= 4) return 'excellent';
  if (score >= 3) return 'good';
  if (score >= 2) return 'average';
  return 'needs-work';
};

const getScoreLabel = (score) => {
  if (score >= 4) return 'Excellent';
  if (score >= 3) return 'Good';
  if (score >= 2) return 'Average';
  return 'Needs Work';
};

const ValuationReport = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.scores && user?.valuation) {
      setReport({
        scores: user.scores,
        valuation: user.valuation,
        questionnaire: user.questionnaire
      });
    } else {
      fetchValuationReport();
    }
  }, [user]);

  const fetchValuationReport = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/valuation');
      setReport(data);
    } catch (error) {
      console.error('Error fetching valuation:', error);
      if (error.response?.status === 400) {
        toast.info('Please complete the questionnaire first');
        navigate('/questionnaire');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      setLoading(true);
      const { data } = await api.post('/auth/recalculate');
      setReport({
        scores: data.scores,
        valuation: data.valuation,
        questionnaire: user?.questionnaire
      });
      // Update user context
      if (updateUser) {
        updateUser({ ...user, scores: data.scores, valuation: data.valuation });
      }
      toast.success('Scores recalculated successfully!');
    } catch (error) {
      toast.error('Failed to recalculate scores');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !report) {
    return (
      <div className="valuation-loading">
        <div className="spinner-large"></div>
        <p>Loading your valuation report...</p>
      </div>
    );
  }

  const { scores, valuation, questionnaire } = report;
  const scoreKeys = ['team', 'product', 'market', 'sales', 'financing', 'competitive'];

  return (
    <div className="valuation-report">
      <div className="report-header">
        <div className="header-content">
          <h1>CEO Insight Engine</h1>
          <p>Your startup valuation and performance analysis</p>
        </div>
        <button 
          className="btn btn-secondary refresh-btn"
          onClick={handleRecalculate}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? 'spinning' : ''} />
          Recalculate
        </button>
      </div>

      {/* Valuation Hero */}
      <div className="valuation-hero">
        <div className="valuation-main">
          <span className="valuation-label">Estimated Valuation</span>
          <div className="valuation-value">
            {valuation?.estimatedValue || 'Not Available'}
          </div>
          {valuation?.valuationRange && (
            <div className="valuation-range">
              Range: {valuation.valuationRange.min} - {valuation.valuationRange.max}
            </div>
          )}
        </div>
        
        <div className="valuation-meta">
          <div className="meta-item">
            <span className="meta-label">Overall Score</span>
            <div className={`meta-value score-${getScoreColor(scores?.overall)}`}>
              {scores?.overall?.toFixed(1) || 'N/A'} / 5
            </div>
          </div>
          <div className="meta-item">
            <span className="meta-label">Revenue Multiple</span>
            <div className="meta-value">
              {valuation?.revenueMultiple ? `${valuation.revenueMultiple}x` : 'N/A'}
            </div>
          </div>
          <div className="meta-item">
            <span className="meta-label">Stage</span>
            <div className="meta-value">
              {questionnaire?.productStage || user?.questionnaire?.productStage || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Score Cards */}
      <div className="scores-section">
        <h2><FiBarChart2 /> Performance Scores</h2>
        <div className="scores-grid">
          {scoreKeys.map(key => {
            const Icon = scoreIcons[key];
            const score = scores?.[key] || 0;
            const colorClass = getScoreColor(score);
            
            return (
              <div key={key} className={`score-card ${colorClass}`}>
                <div className="score-header">
                  <Icon className="score-icon" />
                  <span className="score-label">{scoreLabels[key]}</span>
                </div>
                <div className="score-value-container">
                  <div className="score-value">{score.toFixed(1)}</div>
                  <div className="score-max">/ 5</div>
                </div>
                <div className="score-bar">
                  <div 
                    className="score-fill"
                    style={{ width: `${(score / 5) * 100}%` }}
                  ></div>
                </div>
                <div className="score-status">{getScoreLabel(score)}</div>
                <p className="score-description">{scoreDescriptions[key]}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insights */}
      {valuation?.insights && valuation.insights.length > 0 && (
        <div className="insights-section">
          <h2>💡 Key Insights & Recommendations</h2>
          <div className="insights-list">
            {valuation.insights.map((insight, idx) => (
              <div key={idx} className="insight-item">
                <FiArrowRight className="insight-icon" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="stat-card">
          <span className="stat-label">Business Type</span>
          <span className="stat-value">
            {(user?.questionnaire?.businessCategory || questionnaire?.businessCategory)?.join(', ') || 'N/A'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Market Type</span>
          <span className="stat-value">
            {user?.questionnaire?.marketingType || questionnaire?.marketingType || 'N/A'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Team Size</span>
          <span className="stat-value">
            {user?.questionnaire?.teamSize || questionnaire?.teamSize || 'N/A'} members
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Location</span>
          <span className="stat-value">
            {user?.questionnaire?.stateLocation || questionnaire?.stateLocation || 'N/A'}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="report-actions">
        <button className="btn btn-primary" onClick={() => navigate('/chat')}>
          Get AI Guidance <FiArrowRight />
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/questionnaire')}>
          Update Profile
        </button>
      </div>
    </div>
  );
};

export default ValuationReport;
