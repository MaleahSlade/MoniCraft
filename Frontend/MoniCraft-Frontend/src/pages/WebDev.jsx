import useProjects from '../hooks/useProjects';
import ProjectGrid from '../components/projects/ProjectGrid';
import EditableDescription from '../components/projects/EditableDescription';

const DEFAULT_DESCRIPTION =
  'Maleah Slade uses the MERN stack to develop practical web-based solutions that address specific needs, solve problems, and improve user experiences. Her background in art and design allows her to consider the full experience of a product, balancing its visual appeal, practical functionality, and the needs of the people who use it.';

export default function WebDev() {
  const { projects, loading, error } = useProjects('webdev');

  return (
    <section className="projects-page">
      <header className="projects-intro">
        <h1>Web Development Work</h1>
        <EditableDescription section="webdev" defaultText={DEFAULT_DESCRIPTION} />
      </header>

      <ProjectGrid projects={projects} loading={loading} error={error} />
    </section>
  );
}