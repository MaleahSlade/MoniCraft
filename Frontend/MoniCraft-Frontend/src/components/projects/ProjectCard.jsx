export default function ProjectCard({ project, index }) {
  const { projectTitle, projectThumbnail, projectUrl, projectDescription } = project;

  // Only allow real web links (blocks things like javascript: URLs)
  const safeUrl = /^https?:\/\//i.test(projectUrl || '') ? projectUrl : null;

  const image = (
    <img src={projectThumbnail} alt={projectTitle || 'Project thumbnail'} />
  );

  return (
    <article className="project-card" style={{ '--i': index }}>
      {safeUrl ? (
        <a href={safeUrl} target="_blank" rel="noopener noreferrer">
          {image}
        </a>
      ) : (
        image
      )}

      <div className="project-card-body">
        {projectTitle && <h2>{projectTitle}</h2>}
        <p>{projectDescription}</p>
        {safeUrl && (
          <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="project-link">
            Visit project →
          </a>
        )}
      </div>
    </article>
  );
}