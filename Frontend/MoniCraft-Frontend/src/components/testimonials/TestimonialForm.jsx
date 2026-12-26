import { useState } from 'react';

export default function TestimonialForm({
  initialText = '',
  initialFirstName = '',
  initialLastName = '',
  isEdit,
  onSave,
  onDelete,
  onCancel,
  submitting,
}) {
  const [text, setText] = useState(initialText);
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ testimonial: text.trim(), firstName: firstName.trim(), lastName: lastName.trim() });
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

      <label>
        First name
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" maxLength={50} required />
      </label>

      <label>
        Last name
        <input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" maxLength={50} required />
      </label>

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