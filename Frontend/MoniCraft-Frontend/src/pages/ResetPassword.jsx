import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { resetPassword } from '../api/usersApi';

export default function ResetPassword() {
  // The part after # is never sent to the web host
  const token = new URLSearchParams(useLocation().hash.slice(1)).get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h1>New password</h1>

      {done ? (
        <p role="status" className="auth-note">Your password has been changed. You can log in with it now.</p>
      ) : !token ? (
        <p role="alert" className="auth-note">This reset link is incomplete. Request a new one.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>
            New password (at least 8 characters)
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
          </label>
          <label>
            Type it again
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" minLength={8} required />
          </label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : 'Save new password'}
          </button>
        </form>
      )}

      <p><Link to="/login" className="auth-link">Log in</Link></p>
      {!done && <p><Link to="/forgot-password" className="auth-link">Request a new link</Link></p>}
    </section>
  );
}
