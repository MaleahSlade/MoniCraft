import { useEffect } from 'react';                                   // ← NEW
import { Link } from 'react-router-dom';
import useProjects from '../hooks/useProjects';
import GraphicProjectList from '../components/graphic/GraphicProjectList';
import Toolkit from '../components/webdev/Toolkit';
import EditableHeading from '../components/projects/EditableHeading';
import EditableDescription from '../components/projects/EditableDescription';
import ReorderProjects from '../components/projects/ReorderProjects';
import { splitToolkit } from '../utils/webdevText';
import './GraphicArt.css';

export default function GraphicArt() {
  const { projects, setProjects, loading, error } = useProjects('graphicart');

  useEffect(() => {                                                  // ← NEW (5 lines)
    document.body.dataset.theme = 'graphicart';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="graphic-page">
      <header className="projects-intro">
        <EditableHeading section="graphicart" />
        <EditableDescription
          section="graphicart"
          renderShown={(description) => {
            // The same "MY TOOLKIT" layout as the Web Development page
            const { intro, groups } = splitToolkit(description);
            return (
              <>
                <p>{intro}</p>
                {groups.length > 0 && <Toolkit groups={groups} collapsible={false} />}
              </>
            );
          }}
        />
      </header>

      <ReorderProjects projects={projects} onSaved={setProjects} />

      <GraphicProjectList projects={projects} loading={loading} error={error} />

      <footer className="projects-footer">
        <Link className="back-link" to="/">Back to Home</Link>
      </footer>
    </section>
  );
}