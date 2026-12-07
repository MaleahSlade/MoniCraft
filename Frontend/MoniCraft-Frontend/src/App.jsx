import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, loading, isOwner, login, loginWithToken, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // NEW: if the address has #token=..., log in with it, then tidy the address
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#token=')) {
      loginWithToken(hash.replace('#token=', '')).then(() => {
        window.history.replaceState(null, '', '/');
      });
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login({ email, password });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  if (loading) return <p>Checking login...</p>;

  if (user) {
    return (
      <div>
        <h1>Hi, {user.username}!</h1>
        <p>Role: {user.classification}</p>
        <p>Owner? {isOwner ? 'Yes' : 'No'}</p>
        <button onClick={logout}>Log out</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleLogin}>
      <h1>MoniCraft</h1>
      <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Log in</button>
      {error && <p>{error}</p>}
    </form>
  );
}

export default App;