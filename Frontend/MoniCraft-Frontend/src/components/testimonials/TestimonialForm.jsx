import { useState } from 'react';

export default function TestimonialForm({
  initialText = '',
  username,
  isEdit,
  onSave,
  onDelete,
  onCancel,
  submitting,
}) {
  const [text, setText] = useState(initialText);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(text.trim());
  };

  return (
    <form className="testimonial-form" onSubmit={handleSubmit}>
      <h1>{isEdit ? 'Edit your testimonial' : 'Add a testimonial'}</h1>

      <label>
        Your testimonial
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          required
        />
      </label>

      <p className="testimonial-byline">- {username}</p>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add testimonial'}
        </button>
        {isEdit && (
          <button type="button" onClick={onDelete} disabled={submitting}>
            Delete
          </button>
        )}
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}