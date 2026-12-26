import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useProjects from '../hooks/useProjects';
import WebProjectGrid from '../components/webdev/WebProjectGrid';
import Toolkit from '../components/webdev/Toolkit';
import EditableHeading from '../components/projects/EditableHeading';
import EditableDescription from '../components/projects/EditableDescription';
import ReorderProjects from '../components/projects/ReorderProjects';
import { splitToolkit } from '../utils/webdevText';
import './WebDev.css';

export default function WebDev() {
  const { projects, setProjects, loading, error } = useProjects('webdev');

  useEffect(() => {
    document.body.dataset.theme = 'webdev';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="webdev-page">
      <header className="projects-intro">
        <EditableHeading section="webdev" />
        <EditableDescription
          section="webdev"
          renderShown={(text) => {
            const { intro, groups } = splitToolkit(text);
            return (
              <>
                <p>{intro}</p>
                {groups.length > 0 && <Toolkit groups={groups} />}
              </>
            );
          }}
        />
      </header>

      <ReorderProjects projects={projects} onSaved={setProjects} />

      <WebProjectGrid projects={projects} loading={loading} error={error} />

      <footer className="projects-footer">
        <Link className="back-link" to="/">Back to Home</Link>
      </footer>
    </section>
  );
}