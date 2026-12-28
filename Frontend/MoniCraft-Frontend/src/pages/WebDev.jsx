import useProjects from '../hooks/useProjects';
import LandingPage from '../components/landing/LandingPage';
import { splitTagLine } from '../utils/tagLine';

export default function WebDev() {
  const { projects, setProjects, loading, error } = useProjects('webdev');

  // The first project in your order is the featured one
  const items = projects.map((project) => {
    const { text, tags } = splitTagLine(project.projectDescription, 'tech stack');
    return {
      key: project._id,
      to: `/projects/${project._id}`,
      title: project.projectTitle,
      image: project.projectThumbnail,
      text,
      tags,
    };
  });

  return (
    <LandingPage
      section="webdev"
      featuredLabel="Featured project"
      linkText="See the project"
      aboutTitle="How I build"
      items={items}
      loading={loading}
      error={error}
      projects={projects}
      onReordered={setProjects}
    />
  );
}
