import { useState } from 'react';
import { createArt, updateArt, uploadArtImage } from '../../api/artApi';
import { ART_CATEGORIES } from '../../constants/artCategories';
import resizeImage from '../../utils/resizeImage';

// Site Owner: add a piece, or edit one
export default function ArtForm({ piece, onSaved, onCancel }) {
  const uploaded = piece?.image.startsWith('/');
  const [form, setForm] = useState({
    category: piece?.category ?? 'charcoal',
    title: piece?.title ?? '',
    caption: piece?.caption ?? '',
    link: piece && !uploaded ? piece.image : '',
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!file && !form.link && !uploaded) {
      setError('Upload a picture or paste an image link.');
      return;
    }
    setSaving(true);
    try {
      let image = form.link.trim() || piece?.image;
      if (file) {
        const small = await resizeImage(file).catch(() => null);
        if (!small) {
          setError('That picture could not be read. Try a HEIC, JPEG or PNG.');
          return;
        }
        image = (await uploadArtImage(small)).image;
      }
      const data = { category: form.category, title: form.title, caption: form.caption, image };
      onSaved(piece ? await updateArt(piece._id, data) : await createArt(data));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the piece.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="art-form" onSubmit={save}>
      <h2>{piece ? 'Edit piece' : 'Add a piece'}</h2>
      <label>
        Upload a picture
        <input type="file" accept="image/*,.heic,.heif" onChange={(e) => setFile(e.target.files[0] ?? null)} />
      </label>
      <label>
        Or paste an image link
        <input type="url" name="link" value={form.link} onChange={change} disabled={Boolean(file)} />
      </label>
      {uploaded && !file && <p>Leave both empty to keep the current picture.</p>}
      <label>
        Category
        <select name="category" value={form.category} onChange={change}>
          {Object.entries(ART_CATEGORIES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Title (optional)
        <input name="title" value={form.title} onChange={change} maxLength={100} />
      </label>
      <label>
        Caption (optional)
        <textarea name="caption" value={form.caption} onChange={change} rows={3} maxLength={500} />
      </label>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save piece'}</button>
        <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
