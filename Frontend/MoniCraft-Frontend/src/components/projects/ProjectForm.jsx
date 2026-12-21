import { useState } from 'react';

// Only these six fields exist in your Project model
const toFormValues = (project) => {
  const p = project ?? {};
  return {
    category: p.category ?? 'webdev',
    projectTitle: p.projectTitle ?? '',
    projectThumbnail: p.projectThumbnail ?? '',
    projectUrl: p.projectUrl ?? '',
    repoUrl: p.repoUrl ?? '',
    projectDescription: p.projectDescription ?? '',
  };
};

export default function ProjectForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(toFormValues(initialValues));
  const isEdit = Boolean(initialValues?._id);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="project-form" onSubmit={handleSubmit}>
      <h2>{isEdit ? 'Edit project' : 'Add a project'}</h2>

      <label>
        Category
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="webdev">Web Development</option>
          <option value="graphicart">Graphic Design</option>
        </select>
      </label>

      <label>
        Title (optional)
        <input name="projectTitle" value={form.projectTitle} onChange={handleChange} />
      </label>

      <label>
        Thumbnail image URL
        <input
          type="url"
          name="projectThumbnail"
          value={form.projectThumbnail}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Project URL {form.category === 'webdev' ? '' : '(optional)'}
        <input
          type="url"
          name="projectUrl"
          value={form.projectUrl}
          onChange={handleChange}
          required={form.category === 'webdev'}
        />
      </label>

      <label>
        Repository URL (optional)
        <input type="url" name="repoUrl" value={form.repoUrl} onChange={handleChange} />
      </label>

      <label>
        Description
        <textarea
          name="projectDescription"
          value={form.projectDescription}
          onChange={handleChange}
          rows={4}
          required
        />
      </label>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add project'}
        </button>
        {isEdit && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}