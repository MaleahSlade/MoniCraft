import { useState } from 'react';
import { isVideo, Video } from './Media';

const FILTERS = ['All', 'Photos', 'Videos'];

// A gallery of extra photos and videos, each with its own caption
export default function AdditionalWork({ title, intro, items, owner }) {
  const [filter, setFilter] = useState('All');
  const added = items.filter((item) => item.url);
  if (added.length === 0 && !owner) return null;

  // The buttons are only useful when there is something of both kinds
  const mixed = added.some((item) => isVideo(item.url)) && added.some((item) => !isVideo(item.url));
  const shown = added.filter((item) => !mixed || filter === 'All' || isVideo(item.url) === (filter === 'Videos'));

  return (
    <section>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
      {added.length === 0 && <div className="case-prompt pcapp-slot">[Edit page to add photos and videos]</div>}
      {mixed && (
        <div className="pcapp-chips">
          {FILTERS.map((name) => (
            <button type="button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="pcapp-more">
        {shown.map((item) => (
          <figure key={`${item.url} ${item.caption}`}>
            {isVideo(item.url) ? (
              <Video url={item.url} title={item.caption || 'Video'} />
            ) : (
              // Opens the whole photo, since the gallery trims it to fit
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <img src={item.url} alt={item.caption || 'Photo from the project'} loading="lazy" />
              </a>
            )}
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
