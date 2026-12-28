import { useState } from 'react';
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

// A link to a picture, with a preview to show that the link works. With video, a video link is fine too
function Picture({ label, value, onChange, video }) {
  const isFilm = video && isVideo(value);
  const [broken, setBroken] = useState('');

  return (
    <div className="pcapp-picture">
      <label>
        {label} link
        <input type="url" value={value} placeholder="https://..." onChange={(e) => onChange(e.target.value)} />
      </label>
      {value && !isFilm && <img key={value} src={value} alt="Preview" onError={() => setBroken(value)} />}
      {value && !isFilm && broken === value && (
        <p role="status">This link does not show a picture. Use the address of the image itself, not of a sharing page.</p>
      )}
    </div>
  );
}

// Items that can be added, removed and moved up
function List({ name, items, blank, onChange, children }) {
  // Each row keeps its own key, so what it shows moves with it
  const [keys, setKeys] = useState(() => items.map(() => crypto.randomUUID()));

  const swapUp = (list, i) => list.map((x, n) => (n === i - 1 ? list[i] : n === i ? list[i - 1] : x));

  return (
    <>
      {items.map((item, i) => (
        <div className="pcapp-item" key={keys[i]}>
          <strong>{name} {i + 1}</strong>
          {children(item, i)}
          <div className="form-actions">
            {i > 0 && (
              <button type="button" onClick={() => { setKeys(swapUp(keys, i)); onChange(swapUp(items, i)); }}>
                Move up
              </button>
            )}
            <button
              type="button"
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
      <button
        type="button"
        onClick={() => {
          setKeys([...keys, crypto.randomUUID()]);
          onChange([...items, blank]);
        }}
      >
        Add {name.toLowerCase()}
      </button>
    </>
  );
}

export default function PcappEditor({ content, onSaved, onCancel }) {
  const [page, setPage] = useState(() => ({
    ...content,
    closingLinkText: content.closingLinkText ?? '',
    closingLinkUrl: content.closingLinkUrl ?? '',
    closingTitle: content.closingTitle || 'What I carried into code',
    whatIMade: content.whatIMade.join(', '),
    cardImages: [0, 1, 2, 3].map((i) => content.cardImages?.[i] ?? ''),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(0); // the numbered point being placed on the photo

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

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const whatIMade = page.whatIMade.split(',').map((s) => s.trim()).filter(Boolean);
      onSaved(await savePcapp({ ...page, whatIMade }));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the page.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="project-page-form pcapp-editor" onSubmit={save}>
      <h1>Edit PCAPP page</h1>
      <p>Add photos and videos as links. Empty ones are not shown to visitors.</p>

      <fieldset>
        <legend>Pictures on the Graphic Design page</legend>
        <p>Up to four picture links. Leave all empty to use pictures from inside the project.</p>
        {[0, 1, 2, 3].map((i) => (
          <Picture key={i} label={`Picture ${i + 1}`} value={page.cardImages[i]} onChange={set('cardImages', i)} />
        ))}
      </fieldset>

      <fieldset>
        <legend>Top of the page</legend>
        {text('Title', ['title'])}
        {text('Short summary', ['summary'], { long: true })}
        {text('What I made (separate with commas)', ['whatIMade'])}
        {picture('Main photo', ['mainImage'])}
        {text('Main photo caption', ['mainCaption'])}
        {pairs('Fact', ['facts'], 'Label', 'Details')}
      </fieldset>

      <fieldset>
        <legend>How my role grew</legend>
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
      </fieldset>

      <fieldset>
        <legend>Key responsibilities</legend>
        {pairs('Responsibility', ['responsibilities'], 'Heading', 'Text', { long: true })}
      </fieldset>

      <fieldset>
        <legend>Say it in plain language</legend>
        {text('Engineer version', ['plainLanguage', 'engineer'], { long: true })}
        {text('Public version', ['plainLanguage', 'everyone'], { long: true })}
      </fieldset>

      <fieldset>
        <legend>Case study</legend>
        {text('Case study title', ['campaign', 'title'])}
        {text('Milestone percentage (fills the progress bar)', ['campaign', 'percent'], { type: 'number' })}
        {text('Finish label', ['campaign', 'finished'])}
        {text('Introduction', ['campaign', 'intro'], { long: true })}
        {text('The goal', ['campaign', 'goal'], { long: true, hint: 'What the milestone needed to say, and to whom' })}
        {text('My approach', ['campaign', 'approach'], { long: true })}
        {text('With the team', ['campaign', 'team'], { long: true })}
        {pairs('Result', ['campaign', 'results'], 'Number', 'What it counts')}
      </fieldset>

      <fieldset>
        <legend>Main campaign picture or video</legend>
        {text('Title (shown under it)', ['campaign', 'mainVideo', 'title'])}
        {picture('Picture or video', ['campaign', 'mainVideo', 'url'], { video: true })}
        {text('Transcript (videos only)', ['campaign', 'mainVideo', 'transcript'], { long: true })}
      </fieldset>

      <fieldset>
        <legend>The campaign feed</legend>
        {text('Account name shown on posts', ['campaign', 'account', 'name'])}
        {text('Account handle', ['campaign', 'account', 'handle'])}
        {text('Note above the posts', ['campaign', 'feedNote'])}
        <List name="Post" items={campaign.posts} blank={{ platform: 'Facebook', day: '', image: '', caption: '', alt: '' }} onChange={set('campaign', 'posts')}>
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
            </>
          )}
        </List>
      </fieldset>

      <fieldset>
        <legend>Instagram story</legend>
        {text('Day', ['campaign', 'storyDay'], { hint: 'Day 2' })}
        <List name="Slide" items={campaign.story} blank={{ url: '', alt: '' }} onChange={set('campaign', 'story')}>
          {(_, i) => (
            <>
              {picture('Picture or video', ['campaign', 'story', i, 'url'], { video: true })}
              {text('Description (for screen readers)', ['campaign', 'story', i, 'alt'])}
            </>
          )}
        </List>
      </fieldset>

      <fieldset>
        <legend>Instagram carousels</legend>
        <List name="Carousel" items={campaign.carousels} blank={{ title: '', day: '', caption: '', images: [] }} onChange={set('campaign', 'carousels')}>
          {(_, i) => (
            <>
              {text('Heading', ['campaign', 'carousels', i, 'title'])}
              {text('Day', ['campaign', 'carousels', i, 'day'], { hint: 'Day 1' })}
              {text('Caption', ['campaign', 'carousels', i, 'caption'], { long: true })}
              <List name="Image" items={campaign.carousels[i]?.images ?? []} blank={{ url: '', alt: '' }} onChange={set('campaign', 'carousels', i, 'images')}>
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
      </fieldset>

      <fieldset>
        <legend>Behind the shot</legend>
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
      </fieldset>

      <fieldset>
        <legend>What I carried into code</legend>
        {text('Heading', ['closingTitle'])}
        {text('Paragraph', ['closing'], { long: true })}
        {text('Link words', ['closingLinkText'], { hint: 'Empty: Read my feature, then the project title' })}
        {text('Link address', ['closingLinkUrl'], { hint: 'https://... Empty: your M Magazine project' })}
        {text('Small note under it', ['disclaimer'], { long: true })}
      </fieldset>

      <fieldset>
        <legend>References</legend>
        {pairs('Reference', ['references'], 'Name', 'Link', { type: 'url' })}
      </fieldset>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="form-actions pcapp-save">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save page'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
