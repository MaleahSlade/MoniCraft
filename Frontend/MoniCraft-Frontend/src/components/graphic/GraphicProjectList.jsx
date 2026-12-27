import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';
import SkillTags from '../webdev/SkillTags';
import { splitTagLine } from '../../utils/tagLine';
import { PCAPP } from '../../constants/pcappContent';

// The PCAPP project has its own page, so its card comes from the code rather than the database
function PcappCard() {
  const images = [PCAPP.mainImage, ...PCAPP.campaign.posts.map((p) => p.image)].filter(Boolean).slice(0, 4);

  return (
    <article className="graphic-project">
      <div className="graphic-project-text">
        <h2>{PCAPP.title}</h2>
        <p>{PCAPP.summary}</p>
        <strong>What I made</strong>
        <SkillTags items={PCAPP.whatIMade} />
        <Link to={PCAPP.path} className="graphic-link">
          Visit project →
        </Link>
      </div>

      {images.length > 0 ? (
        <div className={`graphic-images count-${images.length}`}>
          {images.map((src, i) => (
            <Link to={PCAPP.path} key={i}>
              <img src={src} alt={`PCAPP, image ${i + 1}`} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="graphic-images">
          <Link to={PCAPP.path} className="graphic-tile">
            <strong>75%</strong>
            <span>Destruction Campaign case study</span>
          </Link>
        </div>
      )}
    </article>
  );
}

export default function GraphicProjectList({ projects, loading, error }) {
  return (
    <div className="graphic-list">
      <PcappCard />
      {loading && <p>Loading projects...</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
      {projects.map((project) => {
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
