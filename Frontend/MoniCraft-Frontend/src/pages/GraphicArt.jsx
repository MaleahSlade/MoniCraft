import useProjects from '../hooks/useProjects';
import ProjectGrid from '../components/projects/ProjectGrid';
import EditableDescription from '../components/projects/EditableDescription';

const DEFAULT_DESCRIPTION =
  'Maleah Slade uses bold fonts and unapologetic color to create visually engaging experiences that tell a story and draw audiences in. Her work spans photography and video, social media and digital content, product and packaging design, and illustration, and it is always dynamic, authentic and innovative. She is experienced in designing for print, including pamphlets, posters, banners, brochures, fact sheets, vinyl decals and billboards, as well as web-based graphics and videos for Facebook, Instagram, X, TikTok and YouTube.';

export default function GraphicArt() {
  const { projects, loading, error } = useProjects('graphicart');

  return (
    <section className="projects-page">
      <header className="projects-intro">
        <h1>Graphic Design Work</h1>
        <EditableDescription section="graphicart" defaultText={DEFAULT_DESCRIPTION} />
      </header>

      <ProjectGrid projects={projects} loading={loading} error={error} />
    </section>
  );
}