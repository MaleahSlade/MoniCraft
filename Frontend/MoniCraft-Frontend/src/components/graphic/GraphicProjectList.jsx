import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';
import SkillTags from '../webdev/SkillTags';
import { splitTagLine } from '../../utils/tagLine';

export default function GraphicProjectList({ projects, loading, error }) {
  if (loading) return <p>Loading projects...</p>;
  if (error) return <p role="alert" className="form-error">{error}</p>;
  if (projects.length === 0) return <p>No projects yet. Check back soon!</p>;

  return (
    <div className="graphic-list">
      {projects.map((project, index) => {
        const { text, tags } = splitTagLine(project.projectDescription, 'what i made');
        const pagePath = `/projects/${project._id}`;
        const name = project.projectTitle || 'Project';
        // 1 to 4 pictures; the count decides how they are arranged
        const images = [project.projectThumbnail, ...(project.detailImages ?? [])]
          .filter(Boolean)
          .slice(0, 4);

        return (
          <article className="graphic-project" key={project._id}>
            <div className="graphic-project-text">
              <span className="graphic-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              {project.projectTitle && <h2>{project.projectTitle}</h2>}
              <Paragraphs text={text} />
              {tags.length > 0 && (
                <>
                  <strong>What I made</strong>
                  <SkillTags items={tags} />
                </>
              )}
              <Link to={pagePath} className="graphic-link">
                Visit project →
              </Link>
            </div>

            <div className={`graphic-images count-${images.length}`}>
              {images.map((src, i) => (
                <Link to={pagePath} key={i}>
                  <img src={src} alt={images.length > 1 ? `${name}, image ${i + 1}` : name} />
                </Link>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}
