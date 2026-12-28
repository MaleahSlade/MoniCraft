import { Link } from 'react-router-dom';
import EditableHeading from '../projects/EditableHeading';
import EditableDescription from '../projects/EditableDescription';
import { splitDescription } from '../../utils/landingText';
import './PageSections.css';

// Pieces shared by the Web Development, Graphic Design and Studio Practice pages

// The heading with the first sentence of the description beside it
export function PageHeader({ section }) {
  return (
    <header className="page-header">
      <div>
        <EditableHeading section={section} />
      </div>
      <div className="page-lead">
        <EditableDescription section={section} renderShown={(text) => <p>{splitDescription(text).lead}</p>} />
      </div>
    </header>
  );
}

// The lower section, set off by a line
export function PageAbout({ children }) {
  return <section className="page-about">{children}</section>;
}

export function BackHome() {
  return (
    <footer className="page-footer">
      <Link className="back-link" to="/">Back to Home</Link>
    </footer>
  );
}
