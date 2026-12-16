import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';

export default function ProjectCard({ project, index }) {
  const { projectTitle, projectThumbnail, projectDescription } = project;

  const pagePath = `/projects/${project._id}`;

  // Tell the CSS how tall this card is, so a tall card scrolls fully into view before it sticks
  const cardRef = useRef(null);
  useEffect(() => {
    const card = cardRef.current;
    const observer = new ResizeObserver(() => {
      card.style.setProperty('--card-height', `${card.offsetHeight}px`);
    });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="project-card" ref={cardRef} style={{ '--i': index }}>
      <Link to={pagePath}>
        <img src={projectThumbnail} alt={projectTitle || 'Project thumbnail'} />
      </Link>

      <div className="project-card-body">
        {projectTitle && <h2>{projectTitle}</h2>}
        <Paragraphs text={projectDescription} />
        <Link to={pagePath} className="project-link">
          Visit project →
        </Link>
      </div>
    </article>
  );
}