import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProjectForm from '../../components/projects/ProjectForm';
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../../api/projectsApi';
import { PCAPP_PATH } from '../../constants/pcappContent';
import usePcapp from '../../hooks/usePcapp';
import pcappPicture from '../../utils/pcappPicture';
import { DFTD_PATH } from '../../constants/dftdContent';
import useDftd from '../../hooks/useDftd';
import dftdPicture from '../../utils/dftdPicture';

// The PCAPP project has its own page and editor, so it is listed here without Delete
function PcappRow() {
  const { content, loading } = usePcapp();
  if (loading) return null;
  const image = pcappPicture(content);

  return (
    <li>
      {image ? <img src={image} alt="" width="80" /> : <span style={{ width: 80 }} aria-hidden="true" />}
      <div>
        <strong>{content.title}</strong>
        <span>Graphic Design</span>
      </div>
      <Link to={PCAPP_PATH} className="btn">View page</Link>
      <Link to={PCAPP_PATH} state={{ edit: true }} className="btn">Edit</Link>
    </li>
  );
}

// Designs From the Desk has its own page and editor too
function DftdRow() {
  const { content, loading } = useDftd();
  if (loading) return null;
  const image = dftdPicture(content);

  return (
    <li>
      {image ? <img src={image} alt="" width="80" /> : <span style={{ width: 80 }} aria-hidden="true" />}
      <div>
        <strong>{content.title}</strong>
        <span>Graphic Design{content.published ? '' : ' (hidden from visitors)'}</span>
      </div>
      <Link to={DFTD_PATH} className="btn">View page</Link>
      <Link to={DFTD_PATH} state={{ edit: true }} className="btn">Edit</Link>
    </li>
  );
}

export default function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null); // the project being edited, or null
  const [formKey, setFormKey] = useState(0); // changing this resets the form
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => setError('Could not load projects.'))
      .finally(() => setLoading(false));
  }, []);

  // Gives this page its light blue background (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'manageprojects';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  const handleSubmit = async (data) => {
    setError('');
    setSubmitting(true);
    try {
      if (editing) {
        const updated = await updateProject(editing._id, data);
        setProjects(projects.map((p) => (p._id === updated._id ? updated : p)));
        setEditing(null);
      } else {
        const created = await createProject(data);
        // Open the new project's page, ready to fill in
        navigate(`/projects/${created._id}`, { state: { edit: true } });
        return;
      }
      setFormKey((k) => k + 1); // clear the form
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    setError('');
    try {
      await deleteProject(id);
      setProjects(projects.filter((p) => p._id !== id));
      if (editing?._id === id) setEditing(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete that project.');
    }
  };

  const startEdit = (project) => {
    setEditing(project);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="manage-page">
      <h1>Manage Projects</h1>

      {error && <p role="alert" className="form-error">{error}</p>}

      <ProjectForm
        key={`${editing?._id ?? 'new'}-${formKey}`}
        initialValues={editing}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
        submitting={submitting}
      />

      <h2>Your projects</h2>
      {loading && <p>Loading...</p>}
      <ul className="project-admin-list">
        <PcappRow />
        <DftdRow />
        {projects.map((p) => (
            <li key={p._id}>
              <img src={p.projectThumbnail} alt="" width="80" />
              <div>
                <strong>{p.projectTitle || '(untitled)'}</strong>
                <span>{p.category === 'webdev' ? 'Web Development' : 'Graphic Design'}</span>
              </div>
              <Link to={`/projects/${p._id}`} className="btn">View page</Link>
              <button onClick={() => startEdit(p)}>Edit</button>
              <button onClick={() => handleDelete(p._id)}>Delete</button>
            </li>
          ))}
      </ul>
    </section>
  );
}