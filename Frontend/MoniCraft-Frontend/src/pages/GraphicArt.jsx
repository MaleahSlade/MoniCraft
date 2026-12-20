import { useEffect } from 'react';                                   // ← NEW
import { Link } from 'react-router-dom';
import useProjects from '../hooks/useProjects';
import ProjectGrid from '../components/projects/ProjectGrid';
import EditableHeading from '../components/projects/EditableHeading';
import EditableDescription from '../components/projects/EditableDescription';

export default function GraphicArt() {
  const { projects, loading, error } = useProjects('graphicart');

  useEffect(() => {                                                  // ← NEW (5 lines)
    document.body.dataset.theme = 'graphicart';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="projects-page">
      <header className="projects-intro">
        <EditableHeading section="graphicart" />
        <EditableDescription section="graphicart" />
      </header>

      <ProjectGrid projects={projects} loading={loading} error={error} />

      <footer className="projects-footer">
        <Link className="back-link" to="/">Back to Home</Link>
      </footer>
    </section>
  );
}