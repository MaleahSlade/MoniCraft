import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import { getProject, updateProject } from '../api/projectsApi';
import ProjectPageForm from '../components/projects/ProjectPageForm';
import CaseStudy from '../components/webdev/CaseStudy';
import GraphicStudy from '../components/graphic/GraphicStudy';
import usePageTitle from '../hooks/usePageTitle';
import usesCaseStudy from '../utils/usesCaseStudy';

// The general project page for each category
const CATEGORY_PAGES = {
  webdev: '/web-development',
  graphicart: '/graphic-design',
};

function ProjectView({ id }) {
  const { isOwner } = useAuth();
  const { getTitle } = useSections();
  const { state } = useLocation();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(state?.edit ? 'top' : null) // the section being edited;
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
      setEditing(null);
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
        startAt={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
        saving={saving}
        error={saveError}
      />
    );
  }

  if (usesCaseStudy(project)) {
    return (
      <CaseStudy
        project={project}
        backLink={
          <Link className="back-link" to={CATEGORY_PAGES[project.category]}>
            ← Back to {getTitle(project.category)}
          </Link>
        }
        onEdit={isOwner ? setEditing : undefined}
        ownerTools={
          isOwner && (
            <button type="button" onClick={() => setEditing('top')}>
              Edit page
            </button>
          )
        }
      />
    );
  }

  return (
    <GraphicStudy
      project={project}
      backLink={
        <Link className="back-link" to={CATEGORY_PAGES.graphicart}>
          ← Back to {getTitle('graphicart')}
        </Link>
      }
      onEdit={isOwner ? setEditing : undefined}
      ownerTools={
        isOwner && (
          <button type="button" onClick={() => setEditing('top')}>
            Edit page
          </button>
        )
      }
    />
  );
}

export default function ProjectPage() {
  const { id } = useParams();

  // White background for project pages (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'projectpage';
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
