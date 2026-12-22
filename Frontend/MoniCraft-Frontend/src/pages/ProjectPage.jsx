import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Paragraphs from '../components/common/Paragraphs';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import { getProject, updateProject } from '../api/projectsApi';
import ProjectPageForm from '../components/projects/ProjectPageForm';
import CaseStudy from '../components/webdev/CaseStudy';
import usePageTitle from '../hooks/usePageTitle';

// The general project page for each category
const CATEGORY_PAGES = {
  webdev: '/web-development',
  graphicart: '/graphic-design',
};

// Only allow real web links (blocks things like javascript: URLs)
const safeLink = (url) => (/^https?:\/\//i.test(url || '') ? url : null);

function ProjectView({ id }) {
  const { isOwner } = useAuth();
  const { getTitle } = useSections();
  const { state } = useLocation();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(Boolean(state?.edit));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  usePageTitle(project?.projectTitle || 'Project');

  useEffect(() => {
    let ignore = false;

    getProject(id)
      .then((data) => {
        if (!ignore) setProject(data);
      })
      .catch(() => {
        if (!ignore) setError('Could not load that project.');
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleSave = async (data) => {
    setSaveError('');
    setSaving(true);
    try {
      setProject(await updateProject(id, data));
      setEditing(false);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Could not save the page.');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p role="alert" className="form-error">{error}</p>;
  if (!project) return <p>Loading project...</p>;

  if (isOwner && editing) {
    return (
      <ProjectPageForm
        project={project}
        onSave={handleSave}
        onCancel={() => setEditing(false)}
        saving={saving}
        error={saveError}
      />
    );
  }

  if (project.category === 'webdev') {
    return (
      <CaseStudy
        project={project}
        backLink={
          <Link className="back-link" to={CATEGORY_PAGES.webdev}>
            ← Back to {getTitle('webdev')}
          </Link>
        }
        ownerTools={
          isOwner && (
            <button type="button" onClick={() => setEditing(true)}>
              Edit page
            </button>
          )
        }
      />
    );
  }

  const liveUrl = safeLink(project.projectUrl);
  const repoUrl = safeLink(project.repoUrl);
  const sections = project.sections ?? [];

  return (
    <>
      <header className="project-page-intro">
        {CATEGORY_PAGES[project.category] && (
          <Link className="back-link" to={CATEGORY_PAGES[project.category]}>
            ← Back to {getTitle(project.category)}
          </Link>
        )}
        <h1>{project.projectTitle || 'Untitled project'}</h1>
        {(liveUrl || repoUrl) && (
          <div className="project-page-links">
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                View Live Project
              </a>
            )}
            {repoUrl && (
              <a href={repoUrl} target="_blank" rel="noopener noreferrer">
                View Repository
              </a>
            )}
          </div>
        )}
        <Paragraphs text={project.projectDescription} />
        {isOwner && (
          <button type="button" onClick={() => setEditing(true)}>
            Edit page
          </button>
        )}
      </header>

      {project.pageDescription && (
        <section className="project-page-description">
          <h2>Project Description</h2>
          <Paragraphs text={project.pageDescription} />
        </section>
      )}

      {sections.map((s, i) => (
        <article className="page-block" key={i}>
          {safeLink(s.image) && <img src={s.image} alt={s.title || `Project image ${i + 1}`} />}
          <div className="page-block-text">
            {s.title && <h2>{s.title}</h2>}
            <Paragraphs text={s.text} />
          </div>
        </article>
      ))}
    </>
  );
}

export default function ProjectPage() {
  const { id } = useParams();

  // White background for project pages (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'projectpage';
    window.scrollTo({ top: 0 });
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="project-page">
      <ProjectView key={id} id={id} />
    </section>
  );
}
