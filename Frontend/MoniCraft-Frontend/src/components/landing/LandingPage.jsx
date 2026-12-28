import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSections } from '../../context/SectionsContext';
import Paragraphs from '../common/Paragraphs';
import EditableHeading from '../projects/EditableHeading';
import EditableDescription from '../projects/EditableDescription';
import ReorderProjects from '../projects/ReorderProjects';
import SkillTags from './SkillTags';
import { splitDescription, splitTitle } from '../../utils/landingText';
import './LandingPage.css';

// The banner for the first project
function Featured({ item, label, linkText }) {
  const { name, subtitle } = splitTitle(item.title);

  return (
    <section className="landing-featured" aria-label="Featured">
      <Link to={item.to} className="landing-featured-picture">
        {item.image ? <img src={item.image} alt={item.title} /> : <span>{name}</span>}
      </Link>
      <div className="landing-featured-text">
        <p className="landing-label">{label}</p>
        <h2>{name}</h2>
        {subtitle && <p className="landing-subtitle">{subtitle}</p>}
        <Paragraphs text={item.text} />
        {item.results?.length > 0 && (
          <ul className="landing-results">
            {item.results.map(([value, caption]) => (
              <li key={`${value} ${caption}`}>
                <strong>{value}</strong> <span>{caption}</span>
              </li>
            ))}
          </ul>
        )}
        {item.tags?.length > 0 && <SkillTags items={item.tags} />}
        <Link to={item.to} className="landing-button">
          {linkText} →
        </Link>
        {item.editTo && (
          <Link to={item.editTo} state={{ edit: true }} className="landing-link">
            Edit project and picture
          </Link>
        )}
      </div>
    </section>
  );
}

function Card({ item }) {
  return (
    <article className="landing-card">
      {item.image && (
        <Link to={item.to}>
          <img src={item.image} alt={item.title || 'Project'} />
        </Link>
      )}
      {item.title && <h3>{item.title}</h3>}
      <Paragraphs text={item.text} />
      {item.tags.length > 0 && <SkillTags items={item.tags} />}
      <Link to={item.to} className="landing-link">
        Visit project →
      </Link>
    </article>
  );
}

// The layout shared by the Web Development and Graphic Design pages:
// short introduction, featured banner, more work, then "how I work" and the toolkit.
// section: whose saved heading, description and theme to use
// items: what to show, the featured one first
export default function LandingPage({
  section, featuredLabel, linkText, aboutTitle, items, loading, error, projects, onReordered,
}) {
  const { loading: textLoading, getDescription } = useSections();
  const { about, groups } = splitDescription(getDescription(section));
  const [featured, ...more] = items;

  useEffect(() => {
    document.body.dataset.theme = section;
    return () => {
      delete document.body.dataset.theme;
    };
  }, [section]);

  return (
    <section className={`landing landing-${section}`}>
      <header className="landing-header">
        <div>
          <EditableHeading section={section} />
        </div>
        <div className="landing-lead">
          <EditableDescription
            section={section}
            renderShown={(text) => <p>{splitDescription(text).lead}</p>}
          />
        </div>
      </header>

      <ReorderProjects projects={projects} onSaved={onReordered} />

      {error && <p role="alert" className="form-error">{error}</p>}
      {loading && <p>Loading projects...</p>}
      {!loading && !featured && !error && <p>No projects yet. Check back soon!</p>}
      {!loading && featured && <Featured item={featured} label={featuredLabel} linkText={linkText} />}

      {!loading && more.length > 0 && (
        <section className="landing-more">
          <h2>More work</h2>
          <div className="landing-grid">
            {more.map((item) => (
              <Card item={item} key={item.key} />
            ))}
          </div>
        </section>
      )}

      {!textLoading && (about || groups.length > 0) && (
        <section className="landing-about">
          {about && (
            <>
              <h2>{aboutTitle}</h2>
              <Paragraphs text={about} />
            </>
          )}
          {groups.length > 0 && (
            <>
              <h2>My toolkit</h2>
              <div className="landing-toolkit">
                {groups.map((group) => (
                  <div key={group.name}>
                    <h3>{group.name}</h3>
                    <p>{group.skills.join(', ')}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <footer className="projects-footer">
        <Link className="back-link" to="/">Back to Home</Link>
      </footer>
    </section>
  );
}
