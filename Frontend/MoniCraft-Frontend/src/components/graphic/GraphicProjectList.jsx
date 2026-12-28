import { Link } from 'react-router-dom';
import Paragraphs from '../common/Paragraphs';
import SkillTags from '../webdev/SkillTags';
import { splitTagLine } from '../../utils/tagLine';
import { PCAPP_PATH } from '../../constants/pcappContent';
import usePcapp from '../../hooks/usePcapp';
import pcappPictures from '../../utils/pcappPictures';
import { useAuth } from '../../context/AuthContext';

// The PCAPP project has its own page and editor, so it has its own card
function PcappCard() {
  const { content: PCAPP, loading } = usePcapp();
  const { isOwner } = useAuth();
  if (loading) return null;
  const images = pcappPictures(PCAPP);

  return (
    <article className="graphic-project">
      <div className="graphic-project-text">
        <h2>{PCAPP.title}</h2>
        <p>{PCAPP.summary}</p>
        <strong>What I made</strong>
        <SkillTags items={PCAPP.whatIMade} />
        <Link to={PCAPP_PATH} className="graphic-link">
          Visit project →
        </Link>
        {isOwner && (
          <Link to={PCAPP_PATH} state={{ edit: true }} className="graphic-link">
            Edit project and pictures
          </Link>
        )}
      </div>

      {images.length > 0 ? (
        <div className={`graphic-images count-${images.length}`}>
          {images.map((src, i) => (
            <Link to={PCAPP_PATH} key={i}>
              <img src={src} alt={`PCAPP, image ${i + 1}`} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="graphic-images">
          <Link to={PCAPP_PATH} className="graphic-tile">
            <strong>{PCAPP.campaign.percent}%</strong>
            <span>{PCAPP.campaign.title}</span>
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
