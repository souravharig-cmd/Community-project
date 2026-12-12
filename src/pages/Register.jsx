import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    householdType: 'General Household',
    city: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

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
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: '560px' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <span className="eyebrow">Create Account</span>
          <h1 style={{ fontSize: '2.1rem', marginBottom: '0.4rem' }}>Join GreenConnect</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1.35rem', fontSize: '0.94rem' }}>
            Create an account to save household energy and solar assessments.
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="reg-name">Full Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Priya Verma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="reg-email">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-type">Profile Type</label>
                <select
                  id="reg-type"
                  className="form-control"
                  value={form.householdType}
                  onChange={(e) => setForm({ ...form, householdType: e.target.value })}
                >
                  <option value="General Household">General Household</option>
                  <option value="Student / Hostel">Student / Hostel</option>
                  <option value="Apartment Resident">Apartment Resident</option>
                  <option value="Small Business">Small Business</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="reg-city">City / Town (Optional)</label>
                <input
                  id="reg-city"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Bengaluru"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-pass">Password (min 6 chars) *</label>
                <input
                  id="reg-pass"
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm">Confirm Password *</label>
                <input
                  id="reg-confirm"
                  type="password"
                  className="form-control"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.25rem' }}
              disabled={submitting}
            >
              <UserPlus size={17} />
              <span>{submitting ? 'Creating account...' : 'Register'}</span>
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.1rem', marginBottom: 0, fontSize: '0.9rem' }}>
            Already registered?{' '}
            <Link to="/login" style={{ fontWeight: 600, color: 'var(--green-800)' }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
