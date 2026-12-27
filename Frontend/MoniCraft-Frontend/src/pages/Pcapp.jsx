import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import useProjects from '../hooks/useProjects';
import usePageTitle from '../hooks/usePageTitle';
import { PCAPP } from '../constants/pcappContent';
import '../components/webdev/CaseStudy.css';
import './Pcapp.css';

const youtubeId = (url) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];

// A YouTube link or a video file
function Video({ url, title }) {
  const id = youtubeId(url);
  return id ? (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      title={title}
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      loading="lazy"
    />
  ) : (
    <video src={url} controls preload="metadata" playsInline aria-label={title} />
  );
}

// Where a picture or video still has to be added. Only the Site Owner sees it.
function Slot({ owner, children }) {
  return owner ? <div className="case-prompt pcapp-slot">[Add in pcappContent.js: {children}]</div> : null;
}

function Chapters({ chapters, owner }) {
  const [current, setCurrent] = useState(0);
  const chapter = chapters[current];
  return (
    <section>
      <h2>How my role grew</h2>
      <div className="pcapp-chapters">
        {chapters.map((c, i) => (
          <button type="button" key={c.name} aria-pressed={i === current} onClick={() => setCurrent(i)}>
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

function Feed({ posts, owner }) {
  const [filter, setFilter] = useState('All');
  const available = owner ? posts : posts.filter((p) => p.image);
  if (available.length === 0) return null;
  const platforms = ['All', ...new Set(available.map((p) => p.platform))];
  const shown = available.filter((p) => filter === 'All' || p.platform === filter);
  return (
    <div>
      <h3>The campaign feed</h3>
      <div className="pcapp-chips">
        {platforms.map((name) => (
          <button type="button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="pcapp-feed">
        {shown.map((p, i) => (
          <figure key={`${p.platform}-${p.image}-${i}`}>
            {p.image ? (
              <a href={p.image} target="_blank" rel="noopener noreferrer">
                <img src={p.image} alt={p.alt || p.caption || `${p.platform} campaign post`} />
              </a>
            ) : (
              <Slot owner={owner}>a campaign graphic</Slot>
            )}
            <figcaption>
              <strong>{p.platform}</strong>
              {p.caption && <span>{p.caption}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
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
                key={point.title}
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
  const { getTitle } = useSections();
  // Finds the M Magazine project, if it has been added, to link to it
  const { projects } = useProjects('graphicart');
  const magazine = projects.find((p) => /m magazine/i.test(p.projectTitle || ''));
  const { campaign } = PCAPP;
  const people = campaign.people.filter((p) => p.url);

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

  return (
    <section className="project-page">
      <div className="case pcapp">
        {backLink}

        <header>
          <h1>{PCAPP.title}</h1>
          <p>{PCAPP.summary}</p>
        </header>

        <dl className="case-facts">
          {PCAPP.facts.map(([label, value]) => (
            <div key={label}>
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
          <Slot owner={owner}>the main photo (mainImage)</Slot>
        )}

        <Chapters chapters={PCAPP.chapters} owner={owner} />

        <section>
          <h2>Key responsibilities</h2>
          <ul className="case-cards">
            {PCAPP.responsibilities.map(([title, text]) => (
              <li key={title}>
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
            <h2>The 75% Destruction Campaign</h2>
            <p>{campaign.intro}</p>
            <div className="pcapp-progress" role="img" aria-label="75 percent of the stockpile destroyed">
              <span />
            </div>
            <div className="pcapp-progress-labels">
              <strong>75% milestone</strong>
              <strong>Finished June 2023</strong>
            </div>
          </div>

          {campaign.mainVideo.url ? (
            <figure className="pcapp-video">
              <Video {...campaign.mainVideo} />
              <figcaption>{campaign.mainVideo.title}</figcaption>
              {campaign.mainVideo.transcript && (
                <details className="case-fold">
                  <summary>Transcript</summary>
                  <p>{campaign.mainVideo.transcript}</p>
                </details>
              )}
            </figure>
          ) : (
            <Slot owner={owner}>the main campaign video (mainVideo)</Slot>
          )}

          <div className="case-columns">
            {[
              ['The goal', campaign.goal, 'what the milestone needed to say, and to whom (goal)'],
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
            {campaign.results.map(([number, words]) => (
              <li key={words}>
                <strong>{number}</strong>
                {words}
              </li>
            ))}
          </ul>

          <Feed posts={campaign.posts} owner={owner} />

          {(people.length > 0 || owner) && (
            <div>
              <h3>Meet the people behind 75%</h3>
              {people.length > 0 ? (
                <div className="pcapp-reel" tabIndex={0} role="region" aria-label="Employee video stories, scroll sideways">
                  {people.map((p) => (
                    <figure key={p.url}>
                      <Video url={p.url} title={p.name || 'Employee story'} />
                      {p.name && <figcaption>{p.name}</figcaption>}
                    </figure>
                  ))}
                </div>
              ) : (
                <Slot owner={owner}>employee video stories (people)</Slot>
              )}
            </div>
          )}

          <BehindTheShot {...campaign.behindTheShot} owner={owner} />
        </section>

        <section>
          <h2>What I carried into code</h2>
          <p>{PCAPP.closing}</p>
          {magazine && (
            <p>
              <Link to={`/projects/${magazine._id}`}>Read my feature: {magazine.projectTitle} →</Link>
            </p>
          )}
          <small>{PCAPP.disclaimer}</small>
        </section>

        <section className="pcapp-references">
          <h2>References</h2>
          <ul>
            {PCAPP.references.map(([name, url]) => (
              <li key={url}>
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
