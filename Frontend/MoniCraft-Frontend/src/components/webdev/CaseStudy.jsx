import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { NEWSLETTER_PATH } from '../newsletter/constants';
import Paragraphs from '../common/Paragraphs';
import Blocks from '../common/Blocks';
import EditSection from '../common/EditSection';
import { splitFoldOut } from '../../utils/projectBlocks';
import { splitTagLine } from '../../utils/tagLine';
import './CaseStudy.css';

// Only allow real web links (blocks things like javascript: URLs)
const isWeb = (url) => /^https?:\/\//i.test(url || '');

function Figure({ image, title, text, alt, className }) {
  return (
    <figure className={className}>
      <a href={image} target="_blank" rel="noopener noreferrer">
        <img src={image} alt={alt || title || 'Project screenshot'} />
      </a>
      {(title || text) && (
        <figcaption>
          {title}
          <Paragraphs text={text} />
        </figcaption>
      )}
    </figure>
  );
}

// Reminder of what to write. Only the Site Owner sees these, and only while a box is empty.
function Prompt({ number, children }) {
  return (
    <div className="case-prompt">
      <strong>Question {number}</strong>
      [{children}]
    </div>
  );
}

// A titled part of the story, with its placeholder while it is empty
function Part({ title, text, number, prompt }) {
  if (!text?.trim() && !prompt) return null;
  return (
    <div className="case-part">
      <h3>{title}</h3>
      {text?.trim() ? <Paragraphs text={text} /> : <Prompt number={number}>{prompt}</Prompt>}
    </div>
  );
}

// The layout every Web Development project page uses
export default function CaseStudy({ project, backLink, ownerTools, onEdit }) {
  // ownerTools is only passed to the Site Owner
  const owner = Boolean(ownerTools);
  const study = project.caseStudy ?? {};
  const summary = splitTagLine(project.projectDescription ?? '', 'tech stack');
  const description = splitTagLine(project.pageDescription ?? '', 'skills demonstrated');
  const { main, foldTitle, fold } = splitFoldOut(description.text);

  const images = (project.sections ?? []).filter((s) => isWeb(s.image));
  const heroUrl = [study.heroImage, project.projectThumbnail].find(isWeb);
  const hero = images.find((s) => s.image === heroUrl) ?? { image: heroUrl };
  const others = images.filter((s) => s.image !== heroUrl);

  // "Emoti Do: Task Manager App" becomes "Emoti Do" in the heading
  const shortName = project.projectTitle?.split(':')[0].trim() || 'This Project';
  const ideasTitle = `Where I'd Take ${shortName} Next`;
  const ideasIntro = project.nextSteps?.intro?.trim();
  const ideas = project.nextSteps?.items ?? [];

  const facts = [
    ['My role', study.role],
    ['Collaborator', study.collaborator],
    ['Built with', summary.tags.join(', ')],
    ['Skills', description.tags.join(', ')],
  ].filter(([, value]) => value?.trim());

  const saved = (study.iterations ?? []).filter((i) => i.feedback || i.change);
  const iterations = owner && saved.length === 0 ? [{}] : saved;

  const heading = (title, id) => (
    <div className="case-heading">
      <h2>{title}</h2>
      <EditSection id={id} name={title} onEdit={onEdit} />
    </div>
  );

  // Cream background for case study pages (see CaseStudy.css)
  useEffect(() => {
    document.body.dataset.layout = 'casestudy';
    return () => {
      delete document.body.dataset.layout;
    };
  }, []);

  return (
    <div className="case">
      {backLink}

      <header className={hero.image ? 'case-hero' : undefined}>
        <div>
          <h1>{project.projectTitle || 'Untitled project'}</h1>
          <Paragraphs text={summary.text} />
          <div className="case-actions">
            {project.newsletter ? (
              <Link className="case-button" to={NEWSLETTER_PATH}>
                View Live Project
              </Link>
            ) : isWeb(project.projectUrl) && (
              <a className="case-button" href={project.projectUrl} target="_blank" rel="noopener noreferrer">
                View Live Project
              </a>
            )}
            {isWeb(project.repoUrl) && (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                View Repository
              </a>
            )}
          </div>
          {ownerTools}
        </div>
        {hero.image && <Figure {...hero} />}
      </header>

      {facts.length > 0 && (
        <dl className="case-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {facts.length > 0 && <EditSection id="facts" name="facts bar" label="Edit facts bar" onEdit={onEdit} />}

      {(study.problem || owner) && (
      <section>
          {heading('The Problem', 'problem')}
          {study.problem ? (
            <Paragraphs text={study.problem} />
          ) : (
            <Prompt number={1}>
              What you wanted to solve, in one or two sentences. What was your user finding hard, and
              why did the existing options not work for them?
            </Prompt>
          )}
        </section>
      )}

      {main.trim() && (
        <section>
          {heading('About the Project', 'about')}
          <Blocks text={main} />
        </section>
      )}

      {iterations.length > 0 && (
      <section>
          {heading('Feedback and Changes', 'feedback')}
          {iterations.map((item, i) => (
            <div className="case-columns" key={i}>
              <Part title="What I Struggled With" text={item.feedback} number={2} prompt={owner ? "Something you struggled with" : undefined} />
              <Part title="What I changed" text={item.change} number={2} prompt={owner ? "The change you made, and whether it helped" : undefined} />
            </div>
          ))}
        </section>
      )}

      {(owner || study.challenge || study.tried || study.fix) && (
      <section>
          {heading('The Hardest Part', 'hardest')}
          <div className="case-columns">
            <Part title="What went wrong" text={study.challenge} number={3} prompt={owner ? "The thing that was hardest to get working" : undefined} />
            <Part title="What I tried" text={study.tried} number={3} prompt={owner ? "Your attempts, including any that missed" : undefined} />
            <Part title="What fixed it" text={study.fix} number={3} prompt={owner ? "The fix, and how you knew it worked" : undefined} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="case-gallery-section">
          <EditSection id="images" name="images" label="Edit images" onEdit={onEdit} />
          <div className="case-gallery">
            {others.map((s, i) => <Figure key={i} {...s} />)}
          </div>
        </section>
      )}

      {foldTitle && (
        <details className="case-fold">
          <summary>{foldTitle}</summary>
          <Blocks text={fold} />
        </details>
      )}

      {(owner || study.quote || study.outcome || study.next) && (
      <section>
          {heading('The Result', 'result')}
          {study.quote && (
            <figure className="case-quote">
              <blockquote>{study.quote}</blockquote>
              {study.quoteBy && <figcaption>{study.quoteBy}</figcaption>}
            </figure>
          )}
          {!study.quote && owner && <Prompt number={4}>“A short quote from your user or tester”</Prompt>}
          <div className="case-columns">
            <Part title="What happened" text={study.outcome} number={4} prompt={owner ? "What you saw: how long they used it, what they came back to, what improved" : undefined} />
            <Part title="What is next" text={study.next} number={4} prompt={owner ? "What they asked for next, or what you would change" : undefined} />
          </div>
        </section>
      )}

      {(owner || ideasIntro || ideas.length > 0) && (
        <section>
          {heading(ideasTitle, 'next-steps')}
          <Paragraphs text={ideasIntro} />
          {ideas.length === 0 && !ideasIntro && owner && (
            <Prompt number={5}>How you would improve this project, with mockups</Prompt>
          )}
          {ideas.length > 0 && (
            <div className="case-gallery">
              {ideas.map((idea, i) => (
                <article className="case-part" key={i}>
                  {isWeb(idea.image) && <Figure image={idea.image} alt={`Mockup: ${idea.title || ideasTitle}`} />}
                  {idea.title && <h3>{idea.title}</h3>}
                  <Paragraphs text={idea.text} />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="case-back-bottom">{backLink}</div>
    </div>
  );
}
