import { useState } from 'react';

// The fields this form edits
const toFormValues = (project) => {
  const p = project ?? {};
  return {
    category: p.category ?? 'webdev',
    projectTitle: p.projectTitle ?? '',
    projectThumbnail: p.projectThumbnail ?? '',
    // Always three boxes; empty ones are dropped when saving
    detailImages: [0, 1, 2].map((i) => p.detailImages?.[i] ?? ''),
    projectUrl: p.projectUrl ?? '',
    newsletter: p.newsletter ?? false,
    repoUrl: p.repoUrl ?? '',
    projectDescription: p.projectDescription ?? '',
  };
};

export default function ProjectForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(toFormValues(initialValues));
  const isEdit = Boolean(initialValues?._id);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const changeDetailImage = (index, value) =>
    setForm({ ...form, detailImages: form.detailImages.map((url, i) => (i === index ? value : url)) });

  const isGraphic = form.category === 'graphicart';
  // The newsletter page is part of this site, so that project needs no link
  const isNewsletter = !isGraphic && form.newsletter;

  const handleSubmit = (e) => {
    e.preventDefault();
    const { detailImages, ...data } = form;
    // Only graphic design cards use the extra images
    if (isGraphic) data.detailImages = detailImages.filter((url) => url.trim());
    data.newsletter = isNewsletter;
    if (isNewsletter) data.projectUrl = '';
    onSubmit(data);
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
        {isGraphic ? 'Main image URL' : 'Thumbnail image URL'}
        <input
          type="url"
          name="projectThumbnail"
          value={form.projectThumbnail}
          onChange={handleChange}
          required
        />
      </label>

      {isGraphic &&
        form.detailImages.map((url, i) => (
          <label key={i}>
            Image {i + 2} URL (optional, shown on the project page)
            <input type="url" value={url} onChange={(e) => changeDetailImage(i, e.target.value)} />
          </label>
        ))}

      {!isGraphic && (
        <label className="check-label">
          <input
            type="checkbox"
            checked={form.newsletter}
            onChange={(e) => setForm({ ...form, newsletter: e.target.checked })}
          />
          This is a newsletter (View Live Project opens the newsletter page)
        </label>
      )}

      {!isNewsletter && (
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
      )}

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