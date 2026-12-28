import './SkillTags.css';

export default function SkillTags({ items }) {
  return (
    <ul className="skill-tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
