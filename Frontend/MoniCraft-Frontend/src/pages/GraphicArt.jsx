import useProjects from '../hooks/useProjects';
import ProjectGrid from '../components/projects/ProjectGrid';
import EditableHeading from '../components/projects/EditableHeading';
import EditableDescription from '../components/projects/EditableDescription';

export default function GraphicArt() {
  const { projects, loading, error } = useProjects('graphicart');

  return (
    <section className="projects-page">
      <header className="projects-intro">
        <EditableHeading section="graphicart" />
        <EditableDescription section="graphicart" />
      </header>

      <ProjectGrid projects={projects} loading={loading} error={error} />
    </section>
  );
}