import { useEffect, useState } from 'react';
import PcappEditor from '../components/graphic/PcappEditor';
import AdditionalWork from '../components/graphic/AdditionalWork';
import CampaignFeed from '../components/graphic/CampaignFeed';
import { isVideo, Video } from '../components/graphic/Media';
import usePcapp from '../hooks/usePcapp';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import useProjects from '../hooks/useProjects';
import usePageTitle from '../hooks/usePageTitle';
import '../components/webdev/CaseStudy.css';
import './Pcapp.css';

// Where a picture or video still has to be added. Only the Site Owner sees it.
function Slot({ owner, children }) {
  return owner ? <div className="case-prompt pcapp-slot">[Edit page to add {children}]</div> : null;
}

function Chapters({ chapters, owner }) {
  const [current, setCurrent] = useState(0);
  const chapter = chapters[current] ?? chapters[0];
  if (!chapter) return null;
  return (
    <section>
      <h2>How my role grew</h2>
      <div className="pcapp-chapters">
        {chapters.map((c, i) => (
          <button type="button" key={i} aria-pressed={i === current} onClick={() => setCurrent(i)}>
            <small>Chapter {i + 1}</small>
            {c.name}
          </button>
        ))}
      </div>
      <div className="case-part pcapp-chapter" aria-live="polite">
        <p>{chapter.text}</p>
        {chapter.image ? (
          <img src={chapter.image} alt={chapter.alt || chapter.name} />
        ) : (
          <Slot owner={owner}>a photo for this chapter</Slot>
        )}
      </div>
    </section>
  );
}

function PlainLanguage({ engineer, everyone }) {
  const [plain, setPlain] = useState(true);
  return (
    <section className="pcapp-plain">
      <h2>Say it in plain language</h2>
      <div className="pcapp-chips">
        <button type="button" aria-pressed={!plain} onClick={() => setPlain(false)}>Engineer version</button>
        <button type="button" aria-pressed={plain} onClick={() => setPlain(true)}>Public version</button>
      </div>
      <p aria-live="polite">{plain ? everyone : engineer}</p>
    </section>
  );
}

function BehindTheShot({ image, alt, points, owner }) {
  const [current, setCurrent] = useState(0);
  if (!image && !owner) return null;
  return (
    <div>
      <h3>Behind the shot</h3>
      {image ? (
        <>
          <p>Select a number to see what made this photo hard to get.</p>
          <div className="pcapp-shot">
            <img src={image} alt={alt || 'On-site photo'} />
            {points.map((point, i) => (
              <button
                type="button"
                key={i}
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
                aria-label={point.title}
                aria-pressed={i === current}
                onClick={() => setCurrent(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="case-part" aria-live="polite">
            <strong>{points[current]?.title}</strong>
            <p>{points[current]?.text}</p>
          </div>
        </>
      ) : (
        <Slot owner={owner}>an on-site photo for the numbered points</Slot>
      )}
    </div>
  );
}

export default function Pcapp() {
  const { isOwner: owner } = useAuth();
  const { content: PCAPP, setContent, loading, failed } = usePcapp();
  // Edit on Manage Projects opens the editor straight away
  const { state } = useLocation();
  const [editing, setEditing] = useState(() => Boolean(state?.edit));
  const { getTitle } = useSections();
  // Finds the M Magazine project, if it has been added, to link to it
  const { projects } = useProjects('graphicart');
  const magazine = projects.find((p) => /m magazine/i.test(p.projectTitle || ''));
  const { campaign } = PCAPP;
  // The link under "What I carried into code". Only web addresses and pages of this site are used
  const typed = (PCAPP.closingLinkUrl || '').trim();
  const linkUrl = /^(https?:\/\/|\/(?!\/))/i.test(typed) ? typed : magazine && `/projects/${magazine._id}`;
  const linkText = PCAPP.closingLinkText?.trim() || (!typed && magazine ? `Read my feature: ${magazine.projectTitle}` : 'Read more');

  usePageTitle(PCAPP.title);

  // Same cream background as the other project pages
  useEffect(() => {
    document.body.dataset.theme = 'projectpage';
    document.body.dataset.layout = 'casestudy';
    window.scrollTo({ top: 0 });
    return () => {
      delete document.body.dataset.theme;
      delete document.body.dataset.layout;
    };
  }, []);

  const backLink = (
    <Link className="back-link" to="/graphic-design">
      ← Back to {getTitle('graphicart')}
    </Link>
  );

  if (loading) return <section className="project-page"><p>Loading project...</p></section>;

  if (owner && editing && !failed) {
    return (
      <section className="project-page pcapp-editing">
        <PcappEditor
          content={PCAPP}
          onSaved={(saved) => {
            setContent(saved);
            setEditing(false);
            window.scrollTo({ top: 0 });
          }}
          onCancel={() => setEditing(false)}
        />
      </section>
    );
  }

  return (
    <section className="project-page">
      <div className="case pcapp">
        {backLink}

        <header>
          <h1>{PCAPP.title}</h1>
          <p>{PCAPP.summary}</p>
          {/* Not offered if the saved page could not be loaded, so it is not saved over */}
          {owner && !failed && (
            <button type="button" onClick={() => setEditing(true)}>
              Edit page
            </button>
          )}
          {owner && failed && <p role="alert" className="form-error">Could not load your saved page, so editing is off. Try reloading.</p>}
        </header>

        <dl className="case-facts">
          {PCAPP.facts.map(([label, value], i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {PCAPP.mainImage ? (
          <figure>
            <img src={PCAPP.mainImage} alt={PCAPP.mainCaption || 'PCAPP'} />
            {PCAPP.mainCaption && <figcaption>{PCAPP.mainCaption}</figcaption>}
          </figure>
        ) : (
          <Slot owner={owner}>the main photo</Slot>
        )}

        <Chapters chapters={PCAPP.chapters} owner={owner} />

        <section>
          <h2>Key responsibilities</h2>
          <ul className="case-cards">
            {PCAPP.responsibilities.map(([title, text], i) => (
              <li key={i}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <PlainLanguage {...PCAPP.plainLanguage} />

        <section className="pcapp-study">
          <div>
            <span className="pcapp-eyebrow">Major case study</span>
            <h2>{campaign.title}</h2>
            <p>{campaign.intro}</p>
            <div className="pcapp-progress" role="img" aria-label={`${campaign.percent} percent of the stockpile destroyed`}>
              <span style={{ width: `${campaign.percent}%` }} />
            </div>
            <div className="pcapp-progress-labels">
              <strong>{campaign.percent}% milestone</strong>
              <strong>{campaign.finished}</strong>
            </div>
          </div>

          {campaign.mainVideo.url ? (
            <figure className="pcapp-video">
              {isVideo(campaign.mainVideo.url) ? (
                <Video {...campaign.mainVideo} />
              ) : (
                <img src={campaign.mainVideo.url} alt={campaign.mainVideo.title || campaign.title} />
              )}
              <figcaption>{campaign.mainVideo.title}</figcaption>
              {campaign.mainVideo.transcript && isVideo(campaign.mainVideo.url) && (
                <details className="case-fold">
                  <summary>Transcript</summary>
                  <p>{campaign.mainVideo.transcript}</p>
                </details>
              )}
            </figure>
          ) : (
            <Slot owner={owner}>the main campaign picture or video</Slot>
          )}

          <div className="case-columns">
            {[
              ['The goal', campaign.goal, 'what the milestone needed to say, and to whom'],
              ['My approach', campaign.approach, 'your approach'],
              ['With the team', campaign.team, "the team's part"],
            ].map(([title, text, hint]) =>
              text || owner ? (
                <div key={title}>
                  <h3>{title}</h3>
                  {text ? <p>{text}</p> : <Slot owner={owner}>{hint}</Slot>}
                </div>
              ) : null
            )}
          </div>

          <ul className="pcapp-results">
            {campaign.results.map(([number, words], i) => (
              <li key={i}>
                <strong>{number}</strong>
                {words}
              </li>
            ))}
          </ul>

          <CampaignFeed campaign={campaign} owner={owner} />

          <BehindTheShot {...campaign.behindTheShot} owner={owner} />
        </section>

        <section>
          <h2>{PCAPP.closingTitle || 'What I carried into code'}</h2>
          <p>{PCAPP.closing}</p>
          {linkUrl && (
            <p>
              {linkUrl.startsWith('/') ? (
                <Link to={linkUrl}>{linkText} →</Link>
              ) : (
                <a href={linkUrl} target="_blank" rel="noopener noreferrer">{linkText} ↗</a>
              )}
            </p>
          )}
          <small>{PCAPP.disclaimer}</small>
        </section>

        <AdditionalWork
          title={PCAPP.moreTitle || 'Additional work'}
          intro={PCAPP.moreIntro}
          items={PCAPP.more ?? []}
          owner={owner}
        />

        <section className="pcapp-references">
          <h2>References</h2>
          <ul>
            {PCAPP.references.map(([name, url], i) => (
              <li key={i}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="case-back-bottom">{backLink}</div>
      </div>
    </section>
  );
}
