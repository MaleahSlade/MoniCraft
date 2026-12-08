import { useEffect } from 'react';
import useProjects from '../hooks/useProjects';
import ProjectGrid from '../components/projects/ProjectGrid';
import EditableHeading from '../components/projects/EditableHeading';
import EditableDescription from '../components/projects/EditableDescription';

export default function WebDev() {
  const { projects, loading, error } = useProjects('webdev');

  useEffect(() => {
    document.body.dataset.theme = 'webdev';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="projects-page">
      <header className="projects-intro">
        <EditableHeading section="webdev" />
        <EditableDescription section="webdev" />
      </header>

      <ProjectGrid projects={projects} loading={loading} error={error} />
    </section>
  );
}