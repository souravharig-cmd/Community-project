import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, UserCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, loginAsDemoRole, resetPassword, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [resetMode, setResetMode] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }

    if (resetMode) {
      setSubmitting(true);
      try {
        const res = await resetPassword(email);
        setInfo(res.message);
      } catch (err) {
        setError(err.message || 'Unable to send password reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Check your email and password.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoLogin(role) {
    setError('');
    loginAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : redirectTo, { replace: true });
  }

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: '520px' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <span className="eyebrow">Member Access</span>
          <h1 style={{ fontSize: '2.1rem', marginBottom: '0.4rem' }}>
            {resetMode ? 'Reset Your Password' : 'Sign In to GreenConnect'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1.5rem', fontSize: '0.94rem' }}>
            {resetMode
              ? 'Enter your registered email address to request a password reset link.'
              : 'Access your saved household energy audits, solar assessments, and community progress.'}
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              <div>{error}</div>
            </div>
          )}

          {info && (
            <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
              <div>{info}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {!resetMode && (
              <div className="form-group" style={{ marginBottom: '1.1rem' }}>
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {resetMode ? <KeyRound size={17} /> : <LogIn size={17} />}
              <span>{submitting ? 'Please wait...' : resetMode ? 'Request Password Reset' : 'Sign In'}</span>
            </button>
          </form>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '1rem',
              fontSize: '0.88rem',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setResetMode((prev) => !prev);
                setError('');
                setInfo('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--green-800)',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {resetMode ? '← Back to Sign In' : 'Forgot Password?'}
            </button>

            <Link to="/register" style={{ fontWeight: 600, color: 'var(--green-800)' }}>
              Create Account →
            </Link>
          </div>

          {!isFirebaseConfigured && (
            <div
              style={{
                marginTop: '1.65rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ marginBottom: '0.9rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Preview the member or administrator experience with a sample account:
              </div>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => handleDemoLogin('user')}>
                  <UserCheck size={15} />
                  <span>Demo Household User</span>
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDemoLogin('admin')}>
                  <ShieldCheck size={15} />
                  <span>Demo Admin Role</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
