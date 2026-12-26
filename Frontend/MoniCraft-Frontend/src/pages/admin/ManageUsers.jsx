import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUsers, updateUser, deleteUser } from '../../api/usersApi';

export default function ManageUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null); // which row is being edited
  const [form, setForm] = useState({ firstName: '', lastName: '', username: '', email: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(() => setError('Could not load users.'))
      .finally(() => setLoading(false));
  }, []);

  // Gives this page its soft yellow background (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'manageusers';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (u) => {
    setEditingId(u._id);
    setForm({ firstName: u.firstName ?? '', lastName: u.lastName ?? '', username: u.username, email: u.email });
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateUser(editingId, form);
      setUsers(await getUsers()); // reload so the list matches the database
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u) => {
    const ok = window.confirm(
      `Delete ${u.username}? This also deletes their testimonials and cannot be undone.`
    );
    if (!ok) return;
    setError('');
    try {
      await deleteUser(u._id);
      setUsers(users.filter((x) => x._id !== u._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete that user.');
    }
  };

  return (
    <section className="manage-page">
      <h1>Manage Users</h1>

      {error && <p role="alert" className="form-error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul className="user-list">
          {users.map((u) => (
            <li key={u._id}>
              {editingId === u._id ? (
                <form className="user-edit-form" onSubmit={handleSave}>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    aria-label="First name"
                    placeholder="First name"
                    maxLength={50}
                  />
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    aria-label="Last name"
                    placeholder="Last name"
                    maxLength={50}
                  />
                  <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    aria-label="Username"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    aria-label="Email"
                    required
                  />
                  <div className="form-actions">
                    <button type="submit" disabled={saving}>
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} disabled={saving}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="user-info">
                    <strong>{u.username}</strong>
                    <span>{[u.firstName, u.lastName].filter(Boolean).join(' ') || 'No name yet'}</span>
                    <span>{u.email}</span>
                    <span>
                      {u.classification}
                      {u._id === me._id ? ' (you)' : ''}
                    </span>
                  </div>
                  <div className="form-actions">
                    <button type="button" onClick={() => startEdit(u)}>Edit</button>
                    {u._id !== me._id && (
                      <button type="button" onClick={() => handleDelete(u)}>Delete</button>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}