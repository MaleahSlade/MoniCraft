import ProjectCard from './ProjectCard';

export default function ProjectGrid({ projects, loading, error }) {
  if (loading) return <p>Loading projects...</p>;
  if (error) return <p role="alert" className="form-error">{error}</p>;
  if (projects.length === 0) return <p>No projects yet. Check back soon!</p>;

  return (
    <div className="project-stack">
      {projects.map((project, i) => (
        <ProjectCard key={project._id} project={project} index={i} />
      ))}
    </div>
  );
}