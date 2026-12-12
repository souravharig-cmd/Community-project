import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminAccess({ mode }) {
  const isRegister = mode === 'register';
  const {
    login,
    register,
    logout,
    loginAsDemoRole,
    resetPassword,
    isAdmin,
    isAuthenticated,
    isFirebaseConfigured,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [createdAccount, setCreatedAccount] = useState(null);
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!form.email.trim() || !form.email.includes('@') || !form.password) {
      setError('Enter your administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login({ email: form.email, password: form.password });
      if (signedInUser.role !== 'admin') {
        await logout();
        throw new Error('This account does not have administrator access. Contact an authorized administrator.');
      }
      navigate(redirectTo, { replace: true });
    } catch (loginError) {
      setError(loginError.message || 'Unable to sign in to the administrator portal.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegistration(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (form.name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const account = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        householdType: 'Community Administrator',
      });
      await logout();
      setCreatedAccount(account);
      setMessage('Account created. Administrator privileges must be granted by an authorized operator before you can sign in.');
    } catch (registrationError) {
      setError(registrationError.message || 'Unable to create the account.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const result = await resetPassword(form.email);
      setMessage(result.message);
    } catch (resetError) {
      setError(resetError.message || 'Unable to send a password reset email.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoAdmin() {
    try {
      loginAsDemoRole('admin');
      navigate('/admin', { replace: true });
    } catch (demoError) {
      setError(demoError.message);
    }
  }

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <section className="admin-access-page">
      <div className="admin-access-grid">
        <div className="admin-access-intro">
          <span className="admin-kicker">
            <ShieldCheck size={15} /> STAFF ACCESS
          </span>
          <h1>{isRegister ? 'Administrator access starts here.' : 'Welcome to the admin console.'}</h1>
          <p>
            {isRegister
              ? 'Create your account to request access to the GreenConnect management workspace.'
              : 'Sign in with an authorized account to manage community content, members, and feedback.'}
          </p>
          <div className="admin-access-points">
            <div><ShieldCheck size={17} /><span>Protected administrator tools</span></div>
            <div><KeyRound size={17} /><span>Separate sign-in from member accounts</span></div>
          </div>
          <Link to="/" className="admin-back-link">
            <ArrowRight size={15} /> Back to GreenConnect
          </Link>
        </div>

        <div className="admin-access-card">
          <div className="admin-access-card-heading">
            <span className="admin-access-card-icon">
              {isRegister ? <UserPlus size={19} /> : <ShieldCheck size={19} />}
            </span>
            <div>
              <h2>{resetMode ? 'Reset password' : isRegister ? 'Request administrator access' : 'Administrator sign in'}</h2>
              <p>
                {resetMode
                  ? 'We’ll send a reset link to your registered email.'
                  : isRegister
                    ? 'Create credentials to request access.'
                    : 'Use your authorized account credentials.'}
              </p>
            </div>
          </div>

          {error && <div className="alert alert-error admin-form-alert" role="alert">{error}</div>}
          {message && <div className="alert alert-info admin-form-alert" role="status">{message}</div>}

          {createdAccount && isRegister && (
            <div className="admin-promotion-note">
              {isFirebaseConfigured ? (
                <>
                  <strong>Next step: assign the admin role</strong>
                  <span>In Firebase Console, open Firestore → <code>users/{createdAccount.uid}</code> and set <code>role</code> to <code>admin</code>.</span>
                </>
              ) : (
                <>
                  <strong>This account is not an administrator</strong>
                  <span>
                    Demo accounts do not use Firestore roles. Return to <Link to="/admin/login">admin sign in</Link> and
                    choose the preview option to explore the portal.
                  </span>
                </>
              )}
            </div>
          )}

          {!createdAccount && (
            <form
              onSubmit={isRegister ? handleRegistration : resetMode ? handleReset : handleLogin}
              className="admin-access-form"
              noValidate
            >
              {isRegister && (
                <div className="form-group">
                  <label htmlFor="admin-name">Full name</label>
                  <input
                    id="admin-name"
                    className="form-control"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="admin-email">Work email</label>
                <input
                  id="admin-email"
                  className="form-control"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </div>
              {!resetMode && (
                <>
                  <div className="form-group">
                    <label htmlFor="admin-password">Password</label>
                    <input
                      id="admin-password"
                      className="form-control"
                      type="password"
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      value={form.password}
                      onChange={(event) => setForm({ ...form, password: event.target.value })}
                      required
                    />
                  </div>
                  {isRegister && (
                    <div className="form-group">
                      <label htmlFor="admin-confirm-password">Confirm password</label>
                      <input
                        id="admin-confirm-password"
                        className="form-control"
                        type="password"
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                        required
                      />
                    </div>
                  )}
                </>
              )}
              <button type="submit" className="admin-submit-button" disabled={submitting}>
                {submitting ? 'Please wait…' : resetMode ? 'Send reset link' : isRegister ? 'Create request account' : 'Sign in securely'}
                {!submitting && <ArrowRight size={16} />}
              </button>
              {!isRegister && (
                <button
                  type="button"
                  className="admin-text-button"
                  onClick={() => {
                    setResetMode((previous) => !previous);
                    setError('');
                    setMessage('');
                  }}
                >
                  {resetMode ? 'Back to sign in' : 'Forgot password?'}
                </button>
              )}
            </form>
          )}

          {!isRegister && !resetMode && !isFirebaseConfigured && (
            <button type="button" className="admin-preview-button" onClick={handleDemoAdmin}>
              <ShieldCheck size={16} /> Preview admin portal
            </button>
          )}

          <div className="admin-access-switch">
            {isRegister ? (
              <>Already have an account? <Link to="/admin/login">Sign in</Link></>
            ) : (
              <>Need an account? <Link to="/admin/register">Request access</Link></>
            )}
          </div>
          <p className="admin-registration-disclaimer">
            New registrations are not granted administrator privileges automatically.
          </p>
        </div>
      </div>
    </section>
  );
}
