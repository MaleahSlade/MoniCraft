import { useState } from 'react';
import SkillTags from './SkillTags';
import './Toolkit.css';

// The skills shown on phones before the full list is opened.
// A skill only appears if it is also in the toolkit typed into the description.
const CORE_SKILLS = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'MongoDB', 'PostgreSQL'];

// collapsible: on phones, show the core skills and tuck the rest behind a button
export default function Toolkit({ groups, collapsible = true }) {
  const [open, setOpen] = useState(false);
  const all = groups.flatMap((group) => group.skills);
  const core = CORE_SKILLS.filter((skill) => all.includes(skill));

  return (
    <div className={`toolkit${collapsible ? ' is-collapsible' : ''}${open ? ' is-open' : ''}`}>
      {/* Phones only */}
      <SkillTags items={core} className="toolkit-core" />
      <button
        type="button"
        className="toolkit-toggle"
        aria-expanded={open}
        aria-controls="full-toolkit"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Hide full toolkit −' : 'See full toolkit +'}
      </button>

      {/* Always shown on larger screens */}
      <div id="full-toolkit" className="toolkit-full">
        {groups.map((group) => (
          <div key={group.name}>
            <p className="toolkit-name">{group.name}</p>
            <SkillTags items={group.skills} />
          </div>
        ))}
      </div>
    </div>
  );
}
