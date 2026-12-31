import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import DftdEditor from '../components/graphic/DftdEditor';
import { isVideo, Video } from '../components/graphic/Media';
import useDftd from '../hooks/useDftd';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import usePageTitle from '../hooks/usePageTitle';
import '../components/webdev/CaseStudy.css';
import './Pcapp.css';
import './Dftd.css';

// Where a picture or words still have to be added. Only the Site Owner sees it.
function Slot({ owner, children }) {
  return owner ? <div className="case-prompt pcapp-slot">[Edit page to add {children}]</div> : null;
}

// A picture or video link
function Item({ url, alt }) {
  if (!isVideo(url)) return <img src={url} alt={alt} loading="lazy" />;
  const tall = /tiktok\.com|\/shorts\//i.test(url);
  return (
    <div className={tall ? 'dftd-video dftd-tall' : 'dftd-video'}>
      <Video url={url} title={alt || 'Video'} />
    </div>
  );
}

// One yellow dot for each other country, under one dot for each U.S. city
function Dots({ cities, countries }) {
  const towns = Math.min(600, Math.max(0, parseInt(cities, 10) || 0));
  const others = Math.min(13, Math.max(0, parseInt(countries, 10) || 0));
  if (!towns) return null;
  const columns = 13;
  const rows = Math.ceil(towns / columns);
  return (
    <svg
      role="img"
      aria-label={`${towns} dots for U.S. cities and ${others} yellow dots for other countries`}
      viewBox={`0 0 ${columns * 28} ${rows * 28 + 52}`}
    >
      {Array.from({ length: towns }, (_, i) => (
        <circle key={i} cx={(i % columns) * 28 + 14} cy={Math.floor(i / columns) * 28 + 14} r="9" fill="#9ce88d" stroke="#1b1e24" strokeWidth="1.5" />
      ))}
      {Array.from({ length: others }, (_, i) => (
        <circle key={i} cx={(columns - 1 - i) * 28 + 14} cy={rows * 28 + 36} r="11" fill="#ffde59" stroke="#1b1e24" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function Stats({ stats }) {
  const rating = Math.min(5, Math.max(0, parseFloat(stats.rating) || 0));
  return (
    <div className="dftd-badges">
      {stats.sales && (
        <div className="dftd-badge">
          <strong>{stats.sales}</strong>
          <span>sales</span>
        </div>
      )}
      {stats.rating && (
        <div className="dftd-badge dftd-badge-dark">
          <strong>{stats.rating}</strong>
          <span className="dftd-stars" role="img" aria-label={`${stats.rating} out of 5 stars`}>
            ★★★★★
            <span aria-hidden="true" style={{ width: `${(rating / 5) * 100}%` }}>★★★★★</span>
          </span>
          <small>average rating</small>
        </div>
      )}
      {stats.reviews && (
        <div className="dftd-badge dftd-badge-gold">
          <strong>{stats.reviews}</strong>
          <span>reviews</span>
        </div>
      )}
    </div>
  );
}

function Steps({ steps, owner }) {
  const [current, setCurrent] = useState(0);
  const step = steps[current] ?? steps[0];
  if (!step) return null;
  return (
    <section>
      <h2>From keyword to mailbox</h2>
      <p>Pick a step to follow one sticker through the shop.</p>
      <div className="pcapp-chips">
        {steps.map((s, i) => (
          <button type="button" key={i} aria-pressed={i === current} onClick={() => setCurrent(i)}>
            {i + 1}. {s.name}
          </button>
        ))}
      </div>
      <div className="case-part pcapp-chapter" aria-live="polite">
        <p>{step.text}</p>
        {step.image ? (
          <img src={step.image} alt={step.alt || step.name} />
        ) : (
          <Slot owner={owner}>a picture for this step</Slot>
        )}
      </div>
    </section>
  );
}

// The platform a video link points to, used when none is typed in
function platformOf(url) {
  if (/tiktok\.com/i.test(url)) return 'TikTok';
  if (/youtu\.?be/i.test(url)) return 'YouTube';
  return '';
}

function Marketing({ intro, videos, owner }) {
  const shown = videos.filter((video) => video.url);
  return (
    <section className="dftd-dark">
      <h2>Getting the word out</h2>
      <p>{intro}</p>
      {shown.length ? (
        <div className="dftd-videos">
          {shown.map((video, i) => {
            const platform = video.platform || platformOf(video.url);
            return (
              <figure key={`${video.url} ${i}`}>
                <div className="dftd-phone">
                  <Item url={video.url} alt={video.alt || video.caption || `Video ${i + 1}`} />
                </div>
                {(platform || video.caption) && (
                  <figcaption>
                    {platform && <strong>{platform}</strong>}
                    {video.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      ) : (
        <Slot owner={owner}>your videos</Slot>
      )}
    </section>
  );
}

// Screenshots of real reviews. A review typed in without one shows as a card of words
function Reviews({ reviews }) {
  return (
    <div className="dftd-reviews">
      {reviews.map((review, i) => {
        const stars = Math.min(5, Math.max(0, parseInt(review.stars, 10) || 0));
        return (
          <figure key={i}>
            {review.image ? (
              <img src={review.image} alt={review.quote || `Customer review ${i + 1}`} loading="lazy" />
            ) : (
              <>
                {stars > 0 && (
                  <div className="dftd-review-stars" role="img" aria-label={`${stars} out of 5 stars`}>
                    {'★'.repeat(stars)}
                  </div>
                )}
                <blockquote>{review.quote}</blockquote>
                {review.name && <figcaption>{review.name}</figcaption>}
              </>
            )}
          </figure>
        );
      })}
    </div>
  );
}

export default function Dftd() {
  const { isOwner: owner, loading: signingIn } = useAuth();
  const { content: page, setContent, loading, failed } = useDftd();
  // Edit on Manage Projects opens the editor straight away
  const { state } = useLocation();
  const [editing, setEditing] = useState(() => Boolean(state?.edit));
  const { getTitle } = useSections();
  const visible = page.published || owner;

  usePageTitle(visible ? page.title : 'Page not found');

  // Same cream background as the other project pages
  useEffect(() => {
    document.body.dataset.theme = 'projectpage';
    document.body.dataset.layout = 'casestudy';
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

  // Waits for sign-in too, so the owner does not see "Page not found" first
  if (loading || signingIn) return <section className="project-page"><p>Loading project...</p></section>;
  if (!visible) return <section className="project-page"><h1>Page not found</h1>{backLink}</section>;

  if (owner && editing && !failed) {
    return (
      <section className="project-page pcapp-editing">
        <DftdEditor
          content={page}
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

  const { stats, market } = page;
  const reviews = page.reviews.filter((r) => r.image || r.quote);
  const designs = page.designs.filter((d) => d.url);
  const screenshots = market.screenshots.filter((s) => s.url);
  const countryNames = stats.countryNames.trim();

  return (
    <section className="project-page">
      <div className="case pcapp dftd">
        {backLink}

        <header>
          <h1>{page.title}</h1>
          <p>{page.summary}</p>
          {/* Not offered if the saved page could not be loaded, so it is not saved over */}
          {owner && !failed && (
            <button type="button" onClick={() => setEditing(true)}>
              Edit page
            </button>
          )}
          {owner && !failed && !page.published && <p role="status">Visitors cannot see this page yet.</p>}
          {owner && failed && <p role="alert" className="form-error">Could not load your saved page, so editing is off. Try reloading.</p>}
        </header>

        <dl className="case-facts">
          {page.facts.map(([label, value], i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {page.mainImage.url ? (
          <figure>
            <Item url={page.mainImage.url} alt={page.mainImage.alt || page.title} />
          </figure>
        ) : (
          <Slot owner={owner}>the main photo</Slot>
        )}

        <section>
          <h2>The shop on Etsy</h2>
          <Stats stats={stats} />
          {(stats.cities || stats.countries) && (
            <div className="case-part dftd-reach">
              <div>
                <h3>Where our stickers landed</h3>
                {stats.cities && <p><strong>{stats.cities}</strong> cities across the United States</p>}
                {stats.countries && <p><strong>{stats.countries}</strong> countries outside the U.S.</p>}
                {countryNames && <p>{countryNames}</p>}
                <small>Each green dot is one U.S. city. The yellow dots are the other countries.</small>
              </div>
              <Dots cities={stats.cities} countries={stats.countries} />
            </div>
          )}
          {reviews.length > 0 ? (
            <>
              <h3>In our customers' words</h3>
              <p>Real reviews from our Etsy shop.</p>
              <Reviews reviews={reviews} />
            </>
          ) : (
            <Slot owner={owner}>screenshots of real reviews</Slot>
          )}
        </section>

        <Steps steps={page.steps} owner={owner} />

        {(designs.length > 0 || owner) && (
          <section>
            <h2>The designs</h2>
            <p>{page.designsIntro}</p>
            {designs.length ? (
              <div className="dftd-sheet">
                {designs.map((design, i) => (
                  <Item key={`${design.url} ${i}`} url={design.url} alt={design.alt || `Sticker design ${i + 1}`} />
                ))}
              </div>
            ) : (
              <Slot owner={owner}>your sticker designs</Slot>
            )}
          </section>
        )}

        <section>
          <h2>What I handled</h2>
          <ul className="case-cards dftd-jobs">
            {page.handled.map(([title, text], i) => (
              <li key={i}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Marketing intro={page.marketingIntro} videos={page.videos} owner={owner} />

        <section className="dftd-market">
          <span className="pcapp-eyebrow">In person</span>
          <h2>Market day</h2>
          <p>{market.intro}</p>
          {market.photo.url ? (
            <figure>
              <Item url={market.photo.url} alt={market.photo.alt || 'Our market booth'} />
              {market.details && <figcaption>{market.details}</figcaption>}
            </figure>
          ) : (
            <>
              <Slot owner={owner}>a photo of the booth</Slot>
              {market.details && <p>{market.details}</p>}
            </>
          )}
          {(screenshots.length > 0 || owner) && (
            <>
              <h3>How we told people about it</h3>
              {screenshots.length ? (
                <div className="dftd-phones">
                  {screenshots.map((shot, i) => (
                    <div key={`${shot.url} ${i}`}>
                      <Item url={shot.url} alt={shot.alt || `Post about the booth ${i + 1}`} />
                    </div>
                  ))}
                </div>
              ) : (
                <Slot owner={owner}>screenshots of your booth posts</Slot>
              )}
            </>
          )}
        </section>

        <div className="case-back-bottom">{backLink}</div>
      </div>
    </section>
  );
}
