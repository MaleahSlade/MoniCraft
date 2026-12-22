import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useProjects from '../hooks/useProjects';
import usePageTitle from '../hooks/usePageTitle';
import NewsletterReader from '../components/newsletter/NewsletterReader';
import NewsletterEditor from '../components/newsletter/NewsletterEditor';
import { NEWSLETTER_TITLE } from '../components/newsletter/constants';
import '../components/webdev/CaseStudy.css'; // cream page color
import './Newsletter.css';

// The live page behind "View Live Project" on the MS 447 newsletter project
export default function Newsletter() {
  const { isOwner } = useAuth();
  const { projects } = useProjects('webdev');
  const [managing, setManaging] = useState(false);
  usePageTitle(NEWSLETTER_TITLE);

  // Same cream background as the project pages
  useEffect(() => {
    document.body.dataset.theme = 'projectpage';
    document.body.dataset.layout = 'casestudy';
    window.scrollTo({ top: 0 });
    return () => {
      delete document.body.dataset.theme;
      delete document.body.dataset.layout;
    };
  }, []);

  // Back to the newsletter project
  const project = projects.find((p) => p.newsletter);
  const editing = isOwner && managing;

  return (
    <section className="project-page newsletter">
      <Link className="back-link" to={project ? `/projects/${project._id}` : '/web-development'}>
        ← Back to project overview
      </Link>
      <h1>{NEWSLETTER_TITLE}</h1>
      {!editing && <p>Choose an issue to read it as it arrives in an inbox.</p>}
      {isOwner && (
        <button type="button" className="newsletter-toggle" onClick={() => setManaging(!managing)}>
          {managing ? 'View as visitor' : 'Manage issues'}
        </button>
      )}
      {editing ? <NewsletterEditor /> : <NewsletterReader />}
    </section>
  );
}
