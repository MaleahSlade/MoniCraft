import { useEffect } from 'react';
import Paragraphs from '../common/Paragraphs';
import Blocks from '../common/Blocks';
import EditSection from '../common/EditSection';
import { splitFoldOut } from '../../utils/projectBlocks';
import { splitTagLine } from '../../utils/tagLine';
import '../webdev/CaseStudy.css';
import './GraphicStudy.css';

// Only allow real web links (blocks things like javascript: URLs)
const isWeb = (url) => /^https?:\/\//i.test(url || '');

// A linked picture: goes to its own link if it has one, otherwise opens full size
function Picture({ image, title, text, link, alt, className }) {
  const live = isWeb(link);
  const href = live ? link : image;
  const action = live ? 'Visit the live piece' : 'View full size';

  return (
    <figure className={className}>
      <a className="graphic-frame" href={href} target="_blank" rel="noopener noreferrer">
        <img src={image} alt={title || alt} />
      </a>
      <figcaption>
        <div>
          {title && <strong>{title}</strong>}
          <Paragraphs text={text} />
        </div>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {action} <span aria-hidden="true">↗</span>
        </a>
      </figcaption>
    </figure>
  );
}

// Reminder of what to write. Only the Site Owner sees these, and only while a box is empty.
function Prompt({ children }) {
  return <div className="case-prompt">[{children}]</div>;
}

// A heading with its text beside it
function Row({ title, text, prompt, id, onEdit }) {
  if (!text?.trim() && !prompt) return null;
  // Text below a "-----" line goes into a fold-out, as on Web Development pages
  const { main, foldTitle, fold } = splitFoldOut(text ?? '');
  return (
    <section className="graphic-row">
      <div className="case-heading">
        <h2>{title}</h2>
        <EditSection id={id} name={title || 'this text'} onEdit={onEdit} />
      </div>
      {text?.trim() ? (
        <div>
          <Blocks text={main} />
          {foldTitle && (
            <details className="case-fold">
              <summary>{foldTitle}</summary>
              <Blocks text={fold} />
            </details>
          )}
        </div>
      ) : (
        <Prompt>{prompt}</Prompt>
      )}
    </section>
  );
}

// The layout every Graphic Design project page uses
export default function GraphicStudy({ project, backLink, ownerTools, onEdit }) {
  // ownerTools is only passed to the Site Owner
  const owner = Boolean(ownerTools);
  const hint = (words) => (owner ? words : undefined);
  const story = project.graphic ?? {};
  const summary = splitTagLine(project.projectDescription ?? '', 'what i made');
  const name = project.projectTitle || 'Project';

  const blocks = (project.sections ?? []).filter((s) => isWeb(s.image));
  const mainUrl = [project.projectThumbnail, blocks[0]?.image].find(isWeb);
  const main = blocks.find((s) => s.image === mainUrl) ?? (mainUrl && { image: mainUrl });
  // The other image blocks, then any preview images that have no block of their own
  const used = new Set([mainUrl, ...blocks.map((s) => s.image)]);
  const work = [
    ...blocks.filter((s) => s !== main),
    ...(project.detailImages ?? []).filter((url) => isWeb(url) && !used.has(url)).map((image) => ({ image })),
  ];
  // Blocks with words but no picture
  const notes = (project.sections ?? []).filter((s) => !isWeb(s.image) && (s.title || s.text));

  const facts = [
    ['Client', story.client],
    ['My role', story.role],
    ['What I made', summary.tags.join(', ')],
  ].filter(([, value]) => value?.trim());

  const hasFeedback = story.quote || story.request || story.response;

  // Same cream background as the Web Development project pages (see CaseStudy.css)
  useEffect(() => {
    document.body.dataset.layout = 'casestudy';
    return () => {
      delete document.body.dataset.layout;
    };
  }, []);

  return (
    <div className="case graphic-study">
      {backLink}

      <header>
        <h1>{project.projectTitle || 'Untitled project'}</h1>
        <Paragraphs text={summary.text} />
        {(isWeb(project.projectUrl) || isWeb(project.repoUrl)) && (
          <div className="case-actions">
            {isWeb(project.projectUrl) && (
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
        )}
        {ownerTools}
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

      {main && <Picture {...main} alt={name} className="graphic-main" />}

      <Row id="purpose" onEdit={onEdit} title="The purpose" text={project.pageDescription} prompt={hint('Why did the client need this? Who was it meant to reach, and what should they do after seeing it?')} />
      <Row id="process" onEdit={onEdit} title="How I made it" text={story.process} prompt={hint('The brief, sketches or references, the choices you made and why, and what changed between drafts')} />
      {notes.map((s, i) => <Row key={i} id="images" onEdit={onEdit} title={s.title} text={s.text} />)}

      {work.length > 0 && (
        <section>
          <div className="case-heading">
            <h2>The work</h2>
            <EditSection id="images" name="The work" onEdit={onEdit} />
          </div>
          <div className="graphic-gallery">
            {work.map((s, i) => <Picture key={i} {...s} alt={`${name}, image ${i + 2}`} />)}
          </div>
        </section>
      )}

      {(hasFeedback || owner) && (
        <section>
          <div className="case-heading">
            <h2>Client feedback</h2>
            <EditSection id="feedback" name="Client feedback" onEdit={onEdit} />
          </div>
          {story.quote ? (
            <figure className="graphic-quote">
              <blockquote>“{story.quote}”</blockquote>
              {story.quoteBy && <figcaption>{story.quoteBy}</figcaption>}
            </figure>
          ) : (
            owner && <Prompt>The client's main quote, in their words</Prompt>
          )}
          <div className="case-columns">
            {[
              ['What they asked me to change', story.request, 'Their request'],
              ['What I did', story.response, 'Your revision and the result'],
            ].map(([title, text, words]) =>
              text?.trim() || owner ? (
                <div className="case-part" key={title}>
                  <h3>{title}</h3>
                  {text?.trim() ? <Paragraphs text={text} /> : <Prompt>{words}</Prompt>}
                </div>
              ) : null
            )}
          </div>
        </section>
      )}

      <div className="case-back-bottom">{backLink}</div>
    </div>
  );
}
