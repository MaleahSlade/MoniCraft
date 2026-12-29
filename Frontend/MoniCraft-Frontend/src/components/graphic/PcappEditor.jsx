import { useEffect, useState } from 'react';
import { savePcapp } from '../../api/pcappApi';
import { isVideo } from './Media';
import './PcappEditor.css';

// A copy of the page with one value changed, for example at ['campaign', 'goal']
function setAt(target, [key, ...rest], value) {
  const copy = Array.isArray(target) ? [...target] : { ...target };
  copy[key] = rest.length ? setAt(copy[key], rest, value) : value;
  return copy;
}

function Text({ label, value, onChange, long, type = 'text', hint }) {
  return (
    <label>
      {label}
      {long ? (
        <textarea rows={3} value={value} placeholder={hint} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value} placeholder={hint} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

// Shows that a link works
export function Preview({ value, video }) {
  const [broken, setBroken] = useState('');
  if (!value) return <div className="pcapp-preview">No link yet</div>;
  if (video && isVideo(value)) return <div className="pcapp-preview"><span aria-hidden="true">▶</span> Video link</div>;
  if (broken === value) {
    return (
      <p className="pcapp-preview" role="status">
        This link does not show a picture. Use the address of the image itself, not of a sharing page.
      </p>
    );
  }
  return <img className="pcapp-preview" src={value} alt="Preview" onError={() => setBroken(value)} />;
}

// A link to a picture, with a preview. With video, a video link is fine too
function Picture({ label, value, onChange, video }) {
  return (
    <div className="pcapp-picture">
      {value && <Preview value={value} video={video} />}
      <label>
        {label} link
        <input type="url" value={value} placeholder="https://..." onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

// Items that can be added, removed and reordered. With cards, they sit side by side.
// max is the most that can be added
// adder replaces the usual Add button and goes above the items
function List({ name, items, blank, onChange, cards, adder, max = Infinity, children }) {
  // Each row keeps its own key, so what it shows moves with it
  const [keys, setKeys] = useState(() => items.map(() => crypto.randomUUID()));

  const add = (item) => {
    setKeys([...keys, crypto.randomUUID()]);
    onChange([...items, item]);
  };
  const move = (i, by) => {
    const swap = (list) => {
      const copy = [...list];
      [copy[i], copy[i + by]] = [copy[i + by], copy[i]];
      return copy;
    };
    setKeys(swap(keys));
    onChange(swap(items));
  };
  const [back, forward] = cards ? ['←', '→'] : ['↑', '↓'];

  return (
    <>
      {adder?.(add)}
      <div className={cards ? 'pcapp-cards' : 'pcapp-rows'}>
        {items.map((item, i) => (
          <div className="pcapp-item" key={keys[i]}>
            <strong>{name} {i + 1}</strong>
            {children(item, i)}
            <div className="pcapp-item-tools">
              <button type="button" aria-label={`Move ${name} ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>
                {back}
              </button>
              <button type="button" aria-label={`Move ${name} ${i + 1} later`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                {forward}
              </button>
              <button
                type="button"
                className="pcapp-remove"
                onClick={() => {
                  setKeys(keys.filter((_, n) => n !== i));
                  onChange(items.filter((_, n) => n !== i));
                }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      {!adder && items.length < max && (
        <button type="button" className="pcapp-add" onClick={() => add(blank)}>
          Add {name.toLowerCase()}
        </button>
      )}
    </>
  );
}

// Paste a link, then add it to the page
function AddLink({ onAdd, full }) {
  const [link, setLink] = useState('');
  const [hint, setHint] = useState('');
  const submit = () => {
    const url = link.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      setHint('Paste a full link that starts with https://');
      return;
    }
    onAdd(url);
    setLink('');
    setHint('');
  };

  return (
    <div className="pcapp-add-link">
      <input
        type="text"
        inputMode="url"
        aria-label="New photo or video link"
        placeholder="https://..."
        value={link}
        onChange={(e) => setLink(e.target.value)}
        onKeyDown={(e) => {
          // Enter adds the link rather than saving the page
          if (e.key === 'Enter') {
            e.preventDefault();
            if (!full) submit();
          }
        }}
      />
      <button type="button" onClick={submit} disabled={full}>Add to page</button>
      {hint && <p role="alert" className="form-error">{hint}</p>}
      {full && <p role="status">The gallery holds 60 items. Remove one to add another.</p>}
    </div>
  );
}

export default function PcappEditor({ content, onSaved, onCancel }) {
  const [page, setPage] = useState(() => ({
    ...content,
    closingLinkText: content.closingLinkText ?? '',
    closingLinkUrl: content.closingLinkUrl ?? '',
    closingTitle: content.closingTitle || 'What I carried into code',
    cardImages: [content.cardImages?.find(Boolean) ?? ''],
    moreTitle: content.moreTitle || 'Additional work',
    moreIntro: content.moreIntro ?? 'More photos and videos from my time on the project.',
    more: content.more ?? [],
  }));
  const [initial] = useState(() => JSON.stringify(page));
  const [current, setCurrent] = useState('top');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(0); // the numbered point being placed on the photo

  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    const nav = document.querySelector('.navbar');
    if (!nav) return undefined;
    const watch = new ResizeObserver(() => setNavHeight(nav.offsetHeight));
    watch.observe(nav);
    return () => watch.disconnect();
  }, []);

  const { campaign } = page;
  const shot = campaign.behindTheShot;

  const set = (...path) => (value) => setPage((latest) => setAt(latest, path, value));
  const text = (label, path, props) => (
    <Text label={label} value={path.reduce((part, key) => part[key], page)} onChange={set(...path)} {...props} />
  );
  const picture = (label, path, props) => (
    <Picture label={label} value={path.reduce((part, key) => part[key], page)} onChange={set(...path)} {...props} />
  );

  // Lists of [heading, text] pairs
  const pairs = (name, path, first, second, secondProps) => (
    <List name={name} items={path.reduce((part, key) => part[key], page)} blank={['', '']} onChange={set(...path)}>
      {(item, i) => (
        <>
          {text(first, [...path, i, 0])}
          {text(second, [...path, i, 1], secondProps)}
        </>
      )}
    </List>
  );

  const placePoint = (e) => {
    if (!shot.points[placing]) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - box.left) / box.width) * 100);
    const y = Math.round(((e.clientY - box.top) / box.height) * 100);
    const points = shot.points.map((p, i) => (i === placing ? { ...p, x, y } : p));
    set('campaign', 'behindTheShot', 'points')(points);
  };

  const dirty = JSON.stringify(page) !== initial;

  const cancel = () => {
    if (!dirty || window.confirm('Leave without saving your changes?')) onCancel();
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    // A bad link may be in a section that is not showing, so go to it first
    const bad = e.currentTarget.querySelector('input:invalid');
    if (bad) {
      setCurrent(bad.closest('[data-section]').dataset.section);
      setError('Check the highlighted box.');
      requestAnimationFrame(() => bad.reportValidity());
      return;
    }
    setSaving(true);
    try {
      const saved = await savePcapp(page);
      // A server that has not updated yet drops what it does not know about
      const lostPictures = campaign.posts.some(
        (post, i) => post.extraImages?.length && !saved.campaign.posts[i]?.extraImages
      );
      if ((page.more.length > 0 && !saved.more) || lostPictures) {
        setError('Some new items were not saved because the server has not updated yet. Wait for Render to finish, then save again.');
        return;
      }
      onSaved(saved);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the page.');
    } finally {
      setSaving(false);
    }
  };

  // [id, name, how many items it holds]
  const sections = [
    ['card', 'Graphic Design banner', page.cardImages[0] ? 1 : 0],
    ['top', 'Top of the page', ''],
    ['facts', 'Client and role', page.facts.length],
    ['photo', 'Main photo', ''],
    ['chapters', 'Chapters', page.chapters.length],
    ['jobs', 'Responsibilities', page.responsibilities.length],
    ['plain', 'Plain language', ''],
    ['study', 'Case study', ''],
    ['video', 'Campaign video', ''],
    ['feed', 'Feed posts', campaign.posts.length],
    ['insta', 'Story and carousels', campaign.carousels.length + 1],
    ['shot', 'Behind the shot', shot.points.length],
    ['more', 'Additional work', page.more.length],
    ['closing', 'Closing and references', page.references.length],
  ];
  const panel = (id, children) => (
    <section className="pcapp-panel" data-section={id} hidden={current !== id}>
      <h2>{sections.find(([key]) => key === id)[1]}</h2>
      {children}
    </section>
  );

  return (
    <form className="project-page-form pcapp-editor" onSubmit={save} noValidate style={{ '--nav': `${navHeight}px` }}>
      <div className="pcapp-bar">
        <h1>Edit PCAPP page</h1>
        <span role="status">{dirty ? 'Unsaved changes' : ''}</span>
        <button type="button" onClick={cancel} disabled={saving}>Cancel</button>
        <button type="submit" className="pcapp-save" disabled={saving}>
          {saving ? 'Saving...' : 'Save page'}
        </button>
        {error && <p role="alert">{error}</p>}
      </div>

      <div className="pcapp-layout">
        <nav className="pcapp-side" aria-label="Page sections">
          {sections.map(([id, name, count]) => (
            <button type="button" key={id} aria-pressed={current === id} onClick={() => setCurrent(id)}>
              <span>{name}</span>
              <small>{count}</small>
            </button>
          ))}
        </nav>
        <label className="pcapp-pick">
          Section
          <select value={current} onChange={(e) => setCurrent(e.target.value)}>
            {sections.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>

        <div className="pcapp-panels">
          <p>Add photos and videos as links. Empty ones are not shown to visitors.</p>
          {panel('card', <>
        <p>One picture link for the banner on the Graphic Design page. Leave empty to use one from inside the project.</p>
        <Picture label="Banner picture" value={page.cardImages[0]} onChange={set('cardImages', 0)} />
          </>)}
          {panel('top', <>
        {text('Title', ['title'])}
        {text('Short summary', ['summary'], { long: true })}
          </>)}
          {panel('facts', <>
        {pairs('Fact', ['facts'], 'Label', 'Details')}
          </>)}
          {panel('photo', <>
        {picture('Main photo', ['mainImage'])}
        {text('Main photo caption', ['mainCaption'])}
          </>)}
          {panel('chapters', <>
        <List name="Chapter" items={page.chapters} blank={{ name: '', text: '', image: '', alt: '' }} onChange={set('chapters')}>
          {(_, i) => (
            <>
              {text('Name', ['chapters', i, 'name'])}
              {text('Text', ['chapters', i, 'text'], { long: true })}
              {picture('Photo', ['chapters', i, 'image'])}
              {text('Photo description (for screen readers)', ['chapters', i, 'alt'])}
            </>
          )}
        </List>
          </>)}
          {panel('jobs', <>
        {pairs('Responsibility', ['responsibilities'], 'Heading', 'Text', { long: true })}
          </>)}
          {panel('plain', <>
        {text('Engineer version', ['plainLanguage', 'engineer'], { long: true })}
        {text('Public version', ['plainLanguage', 'everyone'], { long: true })}
          </>)}
          {panel('study', <>
        {text('Case study title', ['campaign', 'title'])}
        {text('Milestone percentage (fills the progress bar)', ['campaign', 'percent'], { type: 'number' })}
        {text('Finish label', ['campaign', 'finished'])}
        {text('Introduction', ['campaign', 'intro'], { long: true })}
        {text('The goal', ['campaign', 'goal'], { long: true, hint: 'What the milestone needed to say, and to whom' })}
        {text('My approach', ['campaign', 'approach'], { long: true })}
        {text('With the team', ['campaign', 'team'], { long: true })}
        {pairs('Result', ['campaign', 'results'], 'Number', 'What it counts')}
          </>)}
          {panel('video', <>
        {text('Title (shown under it)', ['campaign', 'mainVideo', 'title'])}
        {picture('Picture or video', ['campaign', 'mainVideo', 'url'], { video: true })}
        {text('Transcript (videos only)', ['campaign', 'mainVideo', 'transcript'], { long: true })}
          </>)}
          {panel('feed', <>
        {text('Account name shown on posts', ['campaign', 'account', 'name'])}
        {text('Account handle', ['campaign', 'account', 'handle'])}
        {text('Note above the posts', ['campaign', 'feedNote'])}
        <List cards name="Post" items={campaign.posts} blank={{ platform: 'Facebook', day: '', image: '', caption: '', alt: '' }} onChange={set('campaign', 'posts')}>
          {(post, i) => (
            <>
              <label>
                Platform
                <select value={post.platform} onChange={(e) => set('campaign', 'posts', i, 'platform')(e.target.value)}>
                  <option>Facebook</option>
                  <option>Instagram</option>
                  <option>X</option>
                </select>
              </label>
              {text('Day', ['campaign', 'posts', i, 'day'], { hint: 'Day 1' })}
              {picture('Picture or video', ['campaign', 'posts', i, 'image'], { video: true })}
              {text('Caption', ['campaign', 'posts', i, 'caption'], { long: true })}
              {text('Description of the picture or video (for screen readers)', ['campaign', 'posts', i, 'alt'])}
              {post.platform === 'X' && (
                <List name="Extra picture" max={3} items={post.extraImages ?? []} blank={{ url: '', alt: '' }} onChange={set('campaign', 'posts', i, 'extraImages')}>
                  {(_, n) => (
                    <>
                      {picture('Picture', ['campaign', 'posts', i, 'extraImages', n, 'url'])}
                      {text('Description (for screen readers)', ['campaign', 'posts', i, 'extraImages', n, 'alt'])}
                    </>
                  )}
                </List>
              )}
            </>
          )}
        </List>
          </>)}
          {panel('insta', <>
        <h3>Instagram story</h3>
        {text('Day', ['campaign', 'storyDay'], { hint: 'Day 2' })}
        <List cards name="Slide" items={campaign.story} blank={{ url: '', alt: '' }} onChange={set('campaign', 'story')}>
          {(_, i) => (
            <>
              {picture('Picture or video', ['campaign', 'story', i, 'url'], { video: true })}
              {text('Description (for screen readers)', ['campaign', 'story', i, 'alt'])}
            </>
          )}
        </List>
        <h3>Instagram carousels</h3>
        <List name="Carousel" items={campaign.carousels} blank={{ title: '', day: '', caption: '', images: [] }} onChange={set('campaign', 'carousels')}>
          {(_, i) => (
            <>
              {text('Heading', ['campaign', 'carousels', i, 'title'])}
              {text('Day', ['campaign', 'carousels', i, 'day'], { hint: 'Day 1' })}
              {text('Caption', ['campaign', 'carousels', i, 'caption'], { long: true })}
              <List cards name="Image" items={campaign.carousels[i]?.images ?? []} blank={{ url: '', alt: '' }} onChange={set('campaign', 'carousels', i, 'images')}>
                {(__, n) => (
                  <>
                    {picture('Picture or video', ['campaign', 'carousels', i, 'images', n, 'url'], { video: true })}
                    {text('Description (for screen readers)', ['campaign', 'carousels', i, 'images', n, 'alt'])}
                  </>
                )}
              </List>
            </>
          )}
        </List>
          </>)}
          {panel('shot', <>
        {picture('On-site photo', ['campaign', 'behindTheShot', 'image'])}
        {text('Photo description (for screen readers)', ['campaign', 'behindTheShot', 'alt'])}
        {shot.image && shot.points.length > 0 && (
          <>
            <p>Click the photo to place point {Math.min(placing, shot.points.length - 1) + 1}.</p>
            <div className="pcapp-place">
              <img src={shot.image} alt="" onClick={placePoint} />
              {shot.points.map((p, i) => (
                <span key={i} style={{ left: `${p.x}%`, top: `${p.y}%` }}>{i + 1}</span>
              ))}
            </div>
          </>
        )}
        <List name="Point" items={shot.points} blank={{ x: 50, y: 50, title: '', text: '' }} onChange={set('campaign', 'behindTheShot', 'points')}>
          {(_, i) => (
            <>
              <button type="button" aria-pressed={placing === i} onClick={() => setPlacing(i)}>
                Place on photo
              </button>
              {text('Heading', ['campaign', 'behindTheShot', 'points', i, 'title'])}
              {text('Text', ['campaign', 'behindTheShot', 'points', i, 'text'], { long: true })}
              {text('Across the photo (0 to 100)', ['campaign', 'behindTheShot', 'points', i, 'x'], { type: 'number' })}
              {text('Down the photo (0 to 100)', ['campaign', 'behindTheShot', 'points', i, 'y'], { type: 'number' })}
            </>
          )}
        </List>
          </>)}
          {panel('more', <>
        {text('Heading', ['moreTitle'])}
        {text('Line under the heading', ['moreIntro'])}
        <p>Paste a link to a photo or video, then write its caption.</p>
        <List
          cards
          name="Item"
          items={page.more}
          onChange={set('more')}
          adder={(add) => <AddLink full={page.more.length >= 60} onAdd={(url) => add({ url, caption: '' })} />}
        >
          {(item, i) => (
            <>
              <Preview value={item.url} video />
              {text('Caption', ['more', i, 'caption'], { long: true, hint: 'What is happening, where and when' })}
              {text('Link', ['more', i, 'url'], { type: 'url' })}
            </>
          )}
        </List>
          </>)}
          {panel('closing', <>
        <h3>What I carried into code</h3>
        {text('Heading', ['closingTitle'])}
        {text('Paragraph', ['closing'], { long: true })}
        {text('Link words', ['closingLinkText'], { hint: 'Empty: Read my feature, then the project title' })}
        {text('Link address', ['closingLinkUrl'], { hint: 'https://... Empty: your M Magazine project' })}
        {text('Small note under it', ['disclaimer'], { long: true })}
        <h3>References</h3>
        {pairs('Reference', ['references'], 'Name', 'Link', { type: 'url' })}
          </>)}
        </div>
      </div>
    </form>
  );
}
