import './Toolkit.css';

export default function SkillTags({ items, className = '' }) {
  return (
    <ul className={`skill-tags ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
