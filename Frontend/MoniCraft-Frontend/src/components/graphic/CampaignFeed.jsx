import { useState } from 'react';
import { isVideo, Video } from './Media';
import './CampaignFeed.css';

const PLATFORMS = ['Facebook', 'Instagram', 'X'];

const ICONS = {
  like: 'M7 11v9H3v-9zM7 11l4-8c2 0 3 1 2.5 3.5L13 9h6c1.5 0 2.3 1 2 2.5l-1.5 7c-.3 1-1 1.5-2 1.5H7',
  comment: 'M21 12a8.5 8 0 0 1-8.5 8c-1.5 0-3-.4-4.2-1L3 20l1.5-4.5A8 8 0 1 1 21 12z',
  share: 'M14 5l7 7-7 7v-4c-6 0-9 1.5-11 5 0-7 4-11 11-11z',
  heart: 'M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20z',
  send: 'M22 3L9 13M22 3l-7 19-6-9-7-4z',
  repost: 'M4 9l3-3 3 3M7 6v10h7M20 15l-3 3-3-3M17 18V8h-7',
  save: 'M6 3h12v18l-6-5-6 5z',
};

function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

const Avatar = ({ name }) => <span className="feed-avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>;

// The picture or video of a post. The Site Owner sees what is still missing
function Media({ url, alt, platform, owner }) {
  if (!url) {
    return owner ? <div className="feed-media feed-missing">[Edit page to add {alt || 'a picture or video link'}]</div> : null;
  }
  return (
    <div className="feed-media">
      {isVideo(url) ? (
        <Video url={url} title={alt || `${platform} campaign video`} />
      ) : (
        <img src={url} alt={alt || `${platform} campaign graphic`} />
      )}
    </div>
  );
}

// An X post with two to four pictures, laid out as one block. 1.91:1 tiles trim the black bars off a 4:3 export and keep the graphic
function Gallery({ items }) {
  return (
    <div className={`feed-media feed-grid count-${items.length}`}>
      {items.map(({ url, alt }, i) => {
        const label = alt || `X campaign picture ${i + 1}`;
        return isVideo(url) ? (
          <Video key={i} url={url} title={label} />
        ) : (
          <a key={i} href={url} target="_blank" rel="noreferrer">
            <img src={url} alt={label} />
          </a>
        );
      })}
    </div>
  );
}

// Colors the hashtags and mentions
const tagged = (words) =>
  words.split(/([#@]\w+)/).map((part, i) => (i % 2 ? <span className="feed-tag" key={i}>{part}</span> : part));

// Instagram shows the first of a long run of closing hashtags and hides the rest
function InstagramCaption({ name, text }) {
  const [open, setOpen] = useState(false);
  const tags = text.match(/(?:\s*#\w+){3,}\s*$/)?.[0] ?? '';
  const body = text.slice(0, text.length - tags.length);
  const shown = open ? tags : tags.match(/\s*#\w+/)?.[0] ?? '';
  return (
    <>
      <p><strong>{name}</strong> {tagged(body + shown)}</p>
      {tags && (
        <button type="button" className="feed-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'less' : '... more'}
        </button>
      )}
    </>
  );
}

function Post({ post, account, owner }) {
  const { platform, day, image, caption, alt } = post;
  const media = <Media url={image} alt={alt} platform={platform} owner={owner} />;
  const username = account.handle.replace('@', '').toLowerCase();

  if (platform === 'Instagram') {
    return (
      <article className="feed-post feed-instagram">
        <header><Avatar name={account.name} /><strong>{username}</strong></header>
        {media}
        <div className="feed-actions"><Icon name="heart" /><Icon name="comment" /><Icon name="send" /><Icon name="save" /></div>
        <InstagramCaption name={username} text={caption} />
        {day && <small>{day}</small>}
      </article>
    );
  }

  if (platform === 'X') {
    const pictures = [{ url: image, alt }, ...(post.extraImages ?? [])].filter((p) => p.url);
    return (
      <article className="feed-post feed-x">
        <Avatar name={account.name} />
        <div>
          <div><strong>{account.name}</strong> <span className="feed-muted">{account.handle}{day && ` · ${day}`}</span></div>
          <p>{tagged(caption)}</p>
          {pictures.length > 1 ? (
            <Gallery items={pictures} />
          ) : (
            <Media url={pictures[0]?.url} alt={pictures[0]?.alt ?? alt} platform={platform} owner={owner} />
          )}
          <div className="feed-actions"><Icon name="comment" /><Icon name="repost" /><Icon name="heart" /><Icon name="share" /></div>
        </div>
      </article>
    );
  }

  return (
    <article className="feed-post feed-facebook">
      <header>
        <Avatar name={account.name} />
        <div>
          <strong>{account.name}</strong>
          <span className="feed-muted">{day ? `${day} · Public` : 'Public'}</span>
        </div>
      </header>
      <p>{tagged(caption)}</p>
      {media}
      <div className="feed-actions">
        <span><Icon name="like" />Like</span>
        <span><Icon name="comment" />Comment</span>
        <span><Icon name="share" />Share</span>
      </div>
    </article>
  );
}

// A swipeable Instagram post. Visitors see only the images that have a link
function Carousel({ carousel, account, owner }) {
  const [current, setCurrent] = useState(0);
  const { title, day, caption } = carousel;
  const images = owner ? carousel.images : carousel.images.filter((image) => image.url);
  const at = Math.max(0, Math.min(current, images.length - 1));
  const image = images[at];
  const step = (by) => setCurrent((at + by + images.length) % images.length);
  const username = account.handle.replace('@', '').toLowerCase();
  const label = `${title} image ${at + 1}`;

  return (
    <div className="feed-carousel">
      <h5>{title}</h5>
      <article className="feed-post feed-instagram">
        <header><Avatar name={account.name} /><strong>{username}</strong></header>
        {image && (
          <div className="feed-slides" role="group" aria-label={`${title} carousel, ${images.length} images`}>
            <div className="feed-square" aria-live="polite">
              {!image.url ? (
                <p>[Edit page to add {label}]</p>
              ) : isVideo(image.url) ? (
                <Video key={image.url} url={image.url} title={image.alt || label} />
              ) : (
                <img src={image.url} alt={image.alt || label} />
              )}
            </div>
            {images.length > 1 && (
              <>
                <span className="feed-count">{at + 1}/{images.length}</span>
                <button type="button" className="feed-arrow prev" aria-label={`Previous ${title} image`} onClick={() => step(-1)}>‹</button>
                <button type="button" className="feed-arrow next" aria-label={`Next ${title} image`} onClick={() => step(1)}>›</button>
              </>
            )}
          </div>
        )}
        {images.length > 1 && (
          <div className="feed-dots" aria-hidden="true">
            {images.map((_, i) => <span key={i} className={i === at ? 'on' : ''} />)}
          </div>
        )}
        <div className="feed-actions"><Icon name="heart" /><Icon name="comment" /><Icon name="send" /><Icon name="save" /></div>
        <InstagramCaption name={username} text={caption} />
        {day && <small>{day}</small>}
      </article>
    </div>
  );
}

function Story({ slides, day, account, owner }) {
  const [current, setCurrent] = useState(0);
  const at = Math.min(current, slides.length - 1);
  const slide = slides[at];
  const step = (by) => setCurrent((at + by + slides.length) % slides.length);

  return (
    <div className="feed-story" role="group" aria-label={`Instagram story, ${slides.length} slides`}>
      <div className="feed-slide" aria-live="polite">
        {!slide.url ? (
          owner && <p>[Edit page to add story slide {at + 1}]</p>
        ) : isVideo(slide.url) ? (
          <Video key={slide.url} url={slide.url} title={slide.alt || `Story slide ${at + 1}`} />
        ) : (
          <img src={slide.url} alt={slide.alt || `Story slide ${at + 1}`} />
        )}
      </div>
      <div className="feed-bars">
        {slides.map((_, i) => (
          <button type="button" key={i} aria-label={`Show slide ${i + 1}`} aria-pressed={i === at} onClick={() => setCurrent(i)}>
            <span className={i <= at ? 'seen' : ''} />
          </button>
        ))}
      </div>
      <div className="feed-story-name">
        <Avatar name={account.name} />
        <strong>{account.handle.replace('@', '').toLowerCase()}</strong>
        <span>{day}</span>
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" className="feed-arrow prev" aria-label="Previous slide" onClick={() => step(-1)}>‹</button>
          <button type="button" className="feed-arrow next" aria-label="Next slide" onClick={() => step(1)}>›</button>
        </>
      )}
    </div>
  );
}

export default function CampaignFeed({ campaign, owner }) {
  const [filter, setFilter] = useState('All');
  const { account, story, storyDay, feedNote } = campaign;
  const posts = campaign.posts.filter(
    (p) => owner || p.image || p.caption || p.extraImages?.some((extra) => extra.url)
  );
  const slides = owner ? story : story.filter((s) => s.url);
  const carousels = campaign.carousels.filter((c) => owner || c.caption || c.images.some((image) => image.url));
  const hasExtras = slides.length > 0 || carousels.length > 0;
  const platforms = PLATFORMS.filter(
    (name) => posts.some((p) => p.platform === name) || (name === 'Instagram' && hasExtras)
  );
  if (platforms.length === 0) return null;

  return (
    <div className="feed">
      <h3>The campaign feed</h3>
      <div className="pcapp-chips">
        {['All', ...platforms].map((name) => (
          <button type="button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name}
          </button>
        ))}
      </div>
      {feedNote && <p className="feed-note">{feedNote}</p>}
      <div className={`feed-columns${filter === 'All' ? '' : ' single'}`}>
        {platforms
          .filter((name) => filter === 'All' || filter === name)
          .map((name) => (
            <div className="feed-column" key={name}>
              <h4>{name}</h4>
              {name === 'Instagram' && slides.length > 0 && (
                <Story slides={slides} day={storyDay} account={account} owner={owner} />
              )}
              {name === 'Instagram' &&
                carousels.map((carousel, i) => (
                  <Carousel key={i} carousel={carousel} account={account} owner={owner} />
                ))}
              {posts.map((post, i) =>
                post.platform === name ? <Post key={i} post={post} account={account} owner={owner} /> : null
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
