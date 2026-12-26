import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GITHUB_URL = `${import.meta.env.VITE_API_URL}/users/auth/github`;

export default function Login() {
  const { isLoggedIn, loading, login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [form, setForm] = useState({ firstName: '', lastName: '', username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? No reason to be here.
  if (loading) return <p>Loading...</p>;
  if (isLoggedIn) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      // Success: isLoggedIn flips to true and the <Navigate> above sends us home
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h1>{mode === 'login' ? 'Log in' : 'Create an account'}</h1>

      <div className="auth-tabs">
        <button
          type="button"
          className={mode === 'login' ? 'active' : ''}
          onClick={() => switchMode('login')}
        >
          Log in
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'active' : ''}
          onClick={() => switchMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit}>
  {mode === 'register' && (
    <>
    <label>
      First name
      <input
        name="firstName"
        value={form.firstName}
        onChange={handleChange}
        autoComplete="given-name"
        maxLength={50}
        required
      />
    </label>
    <label>
      Last name
      <input
        name="lastName"
        value={form.lastName}
        onChange={handleChange}
        autoComplete="family-name"
        maxLength={50}
        required
      />
    </label>
    <label>
      Username
      <input
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="e.g. turtlelover"
        autoComplete="username"
        required
      />
    </label>
    </>
  )}

  <label>
    Email
    <input
      type="email"
      name="email"
      value={form.email}
      onChange={handleChange}
      placeholder="you@example.com"
      autoComplete="email"
      required
    />
  </label>

  <label>
    Password
    <input
      type="password"
      name="password"
      value={form.password}
      onChange={handleChange}
      placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
      minLength={mode === 'register' ? 8 : undefined}
      required
    />
  </label>

  {error && <p role="alert" className="form-error">{error}</p>}

  <button type="submit" disabled={submitting}>
    {submitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Register'}
  </button>
</form>

      {mode === 'login' && (
        <p><Link to="/forgot-password" className="auth-link">Forgot password?</Link></p>
      )}

      <p className="auth-divider">or</p>

      <a className="github-btn" href={GITHUB_URL}>Continue with GitHub</a>
    </section>
  );
}