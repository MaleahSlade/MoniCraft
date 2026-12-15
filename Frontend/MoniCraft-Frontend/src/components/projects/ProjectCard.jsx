import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';

export default function ProjectCard({ project, index }) {
  const { projectTitle, projectThumbnail, projectDescription } = project;

  const pagePath = `/projects/${project._id}`;

  return (
    <article className="project-card" style={{ '--i': index }}>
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