import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';
import SkillTags from './SkillTags';
import { splitTechStack } from '../../utils/webdevText';

export default function WebProjectGrid({ projects, loading, error }) {
  if (loading) return <p>Loading projects...</p>;
  if (error) return <p role="alert" className="form-error">{error}</p>;
  if (projects.length === 0) return <p>No projects yet. Check back soon!</p>;

  return (
    <div className="webdev-grid">
      {projects.map((project) => {
        const { text, tech } = splitTechStack(project.projectDescription);
        const pagePath = `/projects/${project._id}`;

        return (
          <article className="webdev-card" key={project._id}>
            <Link to={pagePath}>
              <img src={project.projectThumbnail} alt={project.projectTitle || 'Project thumbnail'} />
            </Link>
            {project.projectTitle && <h2>{project.projectTitle}</h2>}
            <Paragraphs text={text} />
            {tech.length > 0 && <SkillTags items={tech} />}
            <Link to={pagePath} className="webdev-card-link">
              Visit project →
            </Link>
          </article>
        );
      })}
    </div>
  );
}
