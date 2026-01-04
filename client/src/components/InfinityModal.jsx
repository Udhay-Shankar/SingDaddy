import { useState, useEffect } from 'react';
import { FiX, FiLoader, FiExternalLink, FiLock, FiEye, FiEyeOff, FiUpload, FiCheck, FiArrowRight } from 'react-icons/fi';
import { 
  getInfinityStats, 
  registerOnInfinity, 
  getInfinityLoginToken 
} from '../services/infinityService';
import { useAuth } from '../context/AuthContext';
import '../styles/InfinityModal.css';

const INFINITY_URL = 'https://strat-mu-finagent.onrender.com';

const InfinityModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [noAccount, setNoAccount] = useState(false);
  const [connected, setConnected] = useState(false);
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      checkConnection();
      setShowConnectForm(false);
      setPassword('');
      setConnectError(null);
      setRedirecting(false);
    }
  }, [isOpen]);

  const checkConnection = async () => {
    try {
      setLoading(true);
      const response = await getInfinityStats();
      
      if (response.connected || response.data) {
        setConnected(true);
        setNoAccount(false);
        // Auto-redirect to Infinity
        redirectToInfinity();
      }
    } catch (err) {
      console.error('Error checking Infinity connection:', err);
      if (err.response?.data?.noAccount || err.response?.status === 404) {
        setNoAccount(true);
        setConnected(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!password) {
      setConnectError('Please enter your password');
      return;
    }

    try {
      setConnecting(true);
      setConnectError(null);
      const result = await registerOnInfinity(password);
      
      if (result.success) {
        setShowConnectForm(false);
        setNoAccount(false);
        setConnected(true);
        // Redirect to Infinity after successful connection
        redirectToInfinity();
      }
    } catch (err) {
      console.error('Error connecting to Infinity:', err);
      setConnectError(err.response?.data?.message || 'Failed to connect. Please check your password.');
    } finally {
      setConnecting(false);
    }
  };

  const redirectToInfinity = () => {
    setRedirecting(true);
    // Open Infinity website directly - user signs in with same credentials
    window.open(INFINITY_URL, '_blank');
    
    // Close modal after redirect
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const handleQuickRedirect = () => {
    window.open(INFINITY_URL, '_blank');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="infinity-modal-overlay" onClick={onClose}>
      <div className="infinity-modal infinity-modal-compact" onClick={e => e.stopPropagation()}>
        <div className="infinity-modal-header">
          <div className="infinity-title">
            <span className="infinity-icon">∞</span>
            <h2>Infinity AI CFO</h2>
          </div>
          <button className="close-btn" onClick={onClose}><FiX /></button>
        </div>

        <div className="infinity-modal-body">
          {loading ? (
            <div className="infinity-loading">
              <FiLoader className="spinner" />
              <p>Checking connection...</p>
            </div>
          ) : redirecting ? (
            <div className="infinity-redirecting">
              <div className="redirect-animation">
                <span className="infinity-logo-large">∞</span>
                <FiArrowRight className="arrow-icon" />
                <FiUpload className="upload-icon" />
              </div>
              <h3>Opening Infinity...</h3>
              <p>Sign in with your Singularity email & password</p>
              <FiLoader className="spinner" />
            </div>
          ) : noAccount ? (
            <div className="infinity-connect-section">
              <div className="infinity-hero">
                <div className="hero-icon">∞</div>
                <h3>Connect to Infinity AI CFO</h3>
                <p>Upload your bank statements and get AI-powered financial insights, P&L reports, cashflow forecasts, and GST calculations.</p>
              </div>
              
              <div className="infinity-features-mini">
                <div className="feature-item">
                  <FiUpload />
                  <span>Bank Statement Upload</span>
                </div>
                <div className="feature-item">
                  <FiCheck />
                  <span>Auto Bookkeeping</span>
                </div>
                <div className="feature-item">
                  <FiCheck />
                  <span>P&L & Cashflow Reports</span>
                </div>
                <div className="feature-item">
                  <FiCheck />
                  <span>GST Calculation</span>
                </div>
              </div>

              {!showConnectForm ? (
                <div className="connect-options">
                  <div className="user-info-box">
                    <span className="label">Will be linked to:</span>
                    <span className="email">{user?.email}</span>
                  </div>
                  <button onClick={() => setShowConnectForm(true)} className="connect-btn primary">
                    <FiLock /> Connect & Open Infinity
                  </button>
                  <button onClick={handleQuickRedirect} className="connect-btn secondary">
                    <FiExternalLink /> Open Infinity Website
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConnect} className="connect-form">
                  <div className="form-info">
                    <span className="email-display">{user?.email}</span>
                    <p>Enter your Singularity password to connect</p>
                  </div>
                  
                  <div className="password-input-wrapper">
                    <FiLock className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Your Singularity password"
                      disabled={connecting}
                      autoFocus
                    />
                    <button 
                      type="button" 
                      className="toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                  
                  {connectError && <p className="error-message">{connectError}</p>}
                  
                  <div className="form-actions">
                    <button type="button" onClick={() => setShowConnectForm(false)} className="cancel-btn" disabled={connecting}>
                      Cancel
                    </button>
                    <button type="submit" className="submit-btn" disabled={connecting}>
                      {connecting ? <><FiLoader className="spinner" /> Connecting...</> : <><FiArrowRight /> Connect & Go</>}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : connected ? (
            <div className="infinity-redirecting">
              <div className="redirect-animation">
                <span className="infinity-logo-large">∞</span>
                <FiArrowRight className="arrow-icon" />
                <FiUpload className="upload-icon" />
              </div>
              <h3>Opening Infinity...</h3>
              <p>Sign in with your Singularity email & password</p>
              <button onClick={redirectToInfinity} className="redirect-btn">
                <FiExternalLink /> Open Infinity Now
              </button>
            </div>
          ) : (
            <div className="infinity-error">
              <p>Unable to connect to Infinity. Please try again.</p>
              <button onClick={checkConnection} className="retry-btn">
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InfinityModal;
