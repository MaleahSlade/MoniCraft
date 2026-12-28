import useProjects from '../hooks/useProjects';
import usePcapp from '../hooks/usePcapp';
import LandingPage from '../components/landing/LandingPage';
import { useAuth } from '../context/AuthContext';
import { PCAPP_PATH } from '../constants/pcappContent';
import pcappPicture from '../utils/pcappPicture';
import { splitTagLine } from '../utils/tagLine';

export default function GraphicArt() {
  const { projects, setProjects, loading, error } = useProjects('graphicart');
  const { content: pcapp, loading: pcappLoading } = usePcapp();
  const { isOwner } = useAuth();

  // The PCAPP project has its own page and editor, and is always the featured one
  const featured = {
    key: 'pcapp',
    to: PCAPP_PATH,
    title: pcapp.title,
    text: pcapp.summary,
    image: pcappPicture(pcapp),
    results: pcapp.campaign.results.filter(([value]) => value).slice(0, 3),
    editTo: isOwner ? PCAPP_PATH : null,
  };

  const cards = projects.map((project) => {
    const { text, tags } = splitTagLine(project.projectDescription, 'what i made');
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
      section="graphicart"
      featuredLabel="Featured case study"
      linkText="See the case study"
      aboutTitle="How I design"
      aboutLink={{ to: '/fine-art', text: 'See my studio practice' }}
      items={[featured, ...cards]}
      loading={loading || pcappLoading}
      error={error}
      projects={projects}
      onReordered={setProjects}
    />
  );
}
