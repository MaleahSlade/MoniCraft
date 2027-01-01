import useProjects from '../hooks/useProjects';
import usePcapp from '../hooks/usePcapp';
import useDftd from '../hooks/useDftd';
import { DFTD_PATH } from '../constants/dftdContent';
import { saveDftdPosition } from '../api/dftdApi';
import { saveProjectOrder } from '../api/projectsApi';
import dftdPicture from '../utils/dftdPicture';
import LandingPage from '../components/landing/LandingPage';
import { useAuth } from '../context/AuthContext';
import { PCAPP_PATH } from '../constants/pcappContent';
import pcappPicture from '../utils/pcappPicture';
import { splitTagLine } from '../utils/tagLine';

export default function GraphicArt() {
  const { projects, setProjects, loading, error } = useProjects('graphicart');
  const { content: pcapp, loading: pcappLoading } = usePcapp();
  const { content: dftd, position, setPosition, loading: dftdLoading, failed: dftdFailed } = useDftd();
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

  // Designs From the Desk also has its own page and editor
  const shop = {
    key: 'dftd',
    to: DFTD_PATH,
    title: dftd.title,
    text: dftd.summary,
    image: dftdPicture(dftd),
    tags: ['Sticker design', 'Project management', 'Marketing'],
    editTo: isOwner ? DFTD_PATH : null,
  };

  const cards = projects.map((project) => {
    const { text, tags } = splitTagLine(
      project.projectDescription,
      project.newsletter ? 'tech stack' : 'what i made'
    );
    return {
      key: project._id,
      to: `/projects/${project._id}`,
      title: project.projectTitle,
      image: project.projectThumbnail,
      text,
      tags,
    };
  });

  // Everything under More work can be reordered, Designs From the Desk included
  const at = Math.min(position, cards.length);
  const more = [...cards.slice(0, at), shop, ...cards.slice(at)];

  const shopRow = { _id: shop.key, projectTitle: shop.title, projectThumbnail: shop.image };
  const reorderable = [...projects.slice(0, at), shopRow, ...projects.slice(at)];

  const saveOrder = async (ids) => {
    await saveDftdPosition(ids.indexOf(shop.key));
    await saveProjectOrder(ids.filter((id) => id !== shop.key));
  };

  const reordered = (list) => {
    setPosition(list.findIndex((p) => p._id === shop.key));
    setProjects(list.filter((p) => p._id !== shop.key));
  };

  const busy = loading || pcappLoading || dftdLoading;

  return (
    <LandingPage
      section="graphicart"
      featuredLabel="Featured case study"
      linkText="See the case study"
      aboutTitle="How I design"
      aboutLink={{ to: '/fine-art', text: 'See my studio practice' }}
      items={[featured, ...more]}
      loading={busy}
      error={error}
      // Nothing to reorder until the saved positions have arrived
      projects={busy || error || dftdFailed ? [] : reorderable}
      onReordered={reordered}
      saveOrder={saveOrder}
    />
  );
}
