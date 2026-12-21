import { useRef, useState } from 'react';

export default function ProjectPageForm({ project, onSave, onCancel, saving, error }) {
  const nextKey = useRef(0);
  const newBlock = (s = {}) => ({
    key: nextKey.current++,
    image: s.image ?? '',
    title: s.title ?? '',
    text: s.text ?? '',
  });

  const [form, setForm] = useState({
    projectTitle: project.projectTitle ?? '',
    projectDescription: project.projectDescription ?? '',
    pageDescription: project.pageDescription ?? '',
    projectUrl: project.projectUrl ?? '',
    repoUrl: project.repoUrl ?? '',
  });
  const [blocks, setBlocks] = useState(() =>
    project.sections?.length ? project.sections.map(newBlock) : [newBlock()]
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const changeBlock = (key, field, value) =>
    setBlocks(blocks.map((b) => (b.key === key ? { ...b, [field]: value } : b)));

  const moveUp = (i) => {
    const next = [...blocks];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setBlocks(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Blocks left completely empty are not saved
    const sections = blocks
      .map(({ image, title, text }) => ({ image, title, text }))
      .filter((b) => b.image.trim() || b.title.trim() || b.text.trim());
    onSave({ ...form, sections });
  };

  return (
    <form className="project-page-form" onSubmit={handleSubmit}>
      <h1>Edit project page</h1>

      <label>
        Title
        <input name="projectTitle" value={form.projectTitle} onChange={handleChange} />
      </label>

      <label>
        Short summary (also shown on the overview card)
        <textarea
          name="projectDescription"
          value={form.projectDescription}
          onChange={handleChange}
          rows={3}
          required
        />
      </label>

      <label>
        Project description
        <textarea
          name="pageDescription"
          value={form.pageDescription}
          onChange={handleChange}
          rows={8}
        />
      </label>

      <label>
        Live project link {project.category === 'webdev' ? '' : '(optional)'}
        <input
          type="url"
          name="projectUrl"
          value={form.projectUrl}
          onChange={handleChange}
          required={project.category === 'webdev'}
        />
      </label>

      <label>
        Repository link (optional)
        <input type="url" name="repoUrl" value={form.repoUrl} onChange={handleChange} />
      </label>

      {blocks.map((b, i) => (
        <fieldset key={b.key}>
          <legend>Image block {i + 1}</legend>
          <label>
            Image URL
            <input type="url" value={b.image} onChange={(e) => changeBlock(b.key, 'image', e.target.value)} />
          </label>
          <label>
            Image title
            <input value={b.title} onChange={(e) => changeBlock(b.key, 'title', e.target.value)} />
          </label>
          <label>
            Text
            <textarea value={b.text} rows={4} onChange={(e) => changeBlock(b.key, 'text', e.target.value)} />
          </label>
          <div className="form-actions">
            {i > 0 && (
              <button type="button" onClick={() => moveUp(i)}>Move up</button>
            )}
            <button type="button" onClick={() => setBlocks(blocks.filter((x) => x.key !== b.key))}>
              Remove block
            </button>
          </div>
        </fieldset>
      ))}

      <button type="button" onClick={() => setBlocks([...blocks, newBlock()])}>
        Add image block
      </button>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save page'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
