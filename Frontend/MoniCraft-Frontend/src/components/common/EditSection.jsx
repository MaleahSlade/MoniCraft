// Owner-only button beside a heading that opens the editor at that section
export default function EditSection({ id, name, onEdit, label = 'Edit' }) {
  if (!onEdit) return null;
  return (
    <button type="button" className="case-edit" aria-label={label === 'Edit' ? `Edit ${name}` : undefined} onClick={() => onEdit(id)}>
      {label}
    </button>
  );
}
