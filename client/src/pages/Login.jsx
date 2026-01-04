import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import '../styles/Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(email, password);
      toast.success('Welcome back!');
      
      if (!user.questionnaireCompleted) {
        navigate('/questionnaire');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <img src="/images/logo.svg" alt="Singularity" className="auth-logo" />
          <h1>Welcome Back</h1>
          <p>Sign in to continue your startup journey</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register">Sign Up</Link></p>
        </div>
      </div>

      <div className="auth-decoration">
        <div className="decoration-content">
          <h2>AI-Powered Startup Assistant</h2>
          <p>Get personalized guidance, track your goals, and accelerate your startup journey with Singularity.</p>
          <div className="feature-list">
            <div className="feature-item">
              <span className="feature-icon">💡</span>
              <span>Smart Chat Contexts</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <span>Goal Tracking</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📈</span>
              <span>AI Action Plans</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
