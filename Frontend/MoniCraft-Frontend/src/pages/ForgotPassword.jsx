import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../api/usersApi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      setMessage((await requestPasswordReset(email)).message);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h1>Forgot password</h1>

      {message ? (
        <p role="status" className="auth-note">
          {message} Check your spam folder too. If you signed up with GitHub, use Continue with GitHub instead.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : 'Email me a reset link'}
          </button>
        </form>
      )}

      <p><Link to="/login" className="auth-link">Back to log in</Link></p>
    </section>
  );
}
