import { useEffect, useState } from 'react';
import { saveDftd } from '../../api/dftdApi';
import { CHANNELS } from '../../constants/dftdContent';
import setAt from '../../utils/setAt';
import { List, Picture, Text } from './PcappEditor';
import './PcappEditor.css';

const noPicture = { url: '', alt: '' };

// Same layout as the PCAPP editor: one section at a time, with Save always in view
export default function DftdEditor({ content, onSaved, onCancel }) {
  const [page, setPage] = useState(content);
  const [initial] = useState(() => JSON.stringify(content));
  const [current, setCurrent] = useState('show');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    const nav = document.querySelector('.navbar');
    if (!nav) return undefined;
    const watch = new ResizeObserver(() => setNavHeight(nav.offsetHeight));
    watch.observe(nav);
    return () => watch.disconnect();
  }, []);

  const at = (path) => path.reduce((part, key) => part[key], page);
  const set = (...path) => (value) => setPage((latest) => setAt(latest, path, value));
  const text = (label, path, props) => <Text label={label} value={at(path)} onChange={set(...path)} {...props} />;

  // One picture or video link and its description
  const media = (label, path) => (
    <>
      <Picture label={label} value={at([...path, 'url'])} onChange={set(...path, 'url')} video />
      {text('Description (for screen readers)', [...path, 'alt'])}
    </>
  );
  const gallery = (name, path) => (
    <List cards name={name} items={at(path)} blank={noPicture} onChange={set(...path)}>
      {(_, i) => media('Picture or video', [...path, i])}
    </List>
  );

  // Lists of [heading, text] pairs
  const pairs = (name, path, first, second, secondProps) => (
    <List name={name} items={at(path)} blank={['', '']} onChange={set(...path)}>
      {(_, i) => (
        <>
          {text(first, [...path, i, 0])}
          {text(second, [...path, i, 1], secondProps)}
        </>
      )}
    </List>
  );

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
      onSaved(await saveDftd(page));
    } catch (err) {
      setError(
        err.response?.status === 404
          ? 'The server has not updated yet. Wait for Render to finish, then save again.'
          : err.response?.data?.message || 'Could not save the page.'
      );
    } finally {
      setSaving(false);
    }
  };

  // [id, name, how many items it holds]
  const sections = [
    ['show', 'Visibility and card', page.published ? 'On' : 'Off'],
    ['top', 'Top of the page', ''],
    ['facts', 'Business and role', page.facts.length],
    ['stats', 'Etsy numbers', ''],
    ['reviews', 'Reviews', page.reviews.length],
    ['steps', 'Keyword to mailbox', page.steps.length],
    ['designs', 'The designs', page.designs.length],
    ['jobs', 'What I handled', page.handled.length],
    ['marketing', 'Getting the word out', CHANNELS.reduce((sum, [key]) => sum + page.channels[key].length, 0)],
    ['market', 'Market day', page.market.screenshots.length],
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
        <h1>Edit Designs From the Desk</h1>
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
          {panel('show', <>
            <label>
              Visitors can see this page
              <select value={page.published ? 'yes' : 'no'} onChange={(e) => set('published')(e.target.value === 'yes')}>
                <option value="no">No, only me</option>
                <option value="yes">Yes</option>
              </select>
            </label>
            <p>One picture link for the card on the Graphic Design page. Leave empty to use one from inside the project.</p>
            <Picture label="Card picture" value={page.cardImage} onChange={set('cardImage')} />
          </>)}
          {panel('top', <>
            {text('Title', ['title'])}
            {text('Short summary', ['summary'], { long: true })}
            {media('Main photo', ['mainImage'])}
          </>)}
          {panel('facts', pairs('Fact', ['facts'], 'Label', 'Details'))}
          {panel('stats', <>
            {text('Sales', ['stats', 'sales'])}
            {text('Average rating, out of 5', ['stats', 'rating'])}
            {text('Reviews', ['stats', 'reviews'])}
            {text('U.S. cities (one dot each)', ['stats', 'cities'])}
            {text('Other countries (one gold dot each)', ['stats', 'countries'])}
            {text('Names of the countries', ['stats', 'countryNames'])}
          </>)}
          {panel('reviews', <>
            <p>Use real reviews, word for word. A first name or initial is enough.</p>
            <List name="Review" items={page.reviews} blank={{ quote: '', name: '', stars: '5' }} onChange={set('reviews')}>
              {(_, i) => (
                <>
                  {text('Review', ['reviews', i, 'quote'], { long: true })}
                  {text('Who and when', ['reviews', i, 'name'], { hint: 'J., May 2024' })}
                  {text('Stars (1 to 5)', ['reviews', i, 'stars'], { type: 'number' })}
                </>
              )}
            </List>
          </>)}
          {panel('steps', (
            <List name="Step" items={page.steps} blank={{ name: '', text: '', image: '', alt: '' }} onChange={set('steps')}>
              {(_, i) => (
                <>
                  {text('Name', ['steps', i, 'name'])}
                  {text('Text', ['steps', i, 'text'], { long: true })}
                  <Picture label="Picture" value={page.steps[i].image} onChange={set('steps', i, 'image')} />
                  {text('Picture description (for screen readers)', ['steps', i, 'alt'])}
                </>
              )}
            </List>
          ))}
          {panel('designs', <>
            {text('Line under the heading', ['designsIntro'], { long: true })}
            {gallery('Design', ['designs'])}
          </>)}
          {panel('jobs', pairs('Job', ['handled'], 'Heading', 'Text', { long: true }))}
          {panel('marketing', <>
            {text('Line under the heading', ['marketingIntro'], { long: true })}
            <p>For TikTok, paste the full video link: the one with /video/ and a long number in it.</p>
            {CHANNELS.map(([key, name]) => (
              <div key={key}>
                <h3>{name}</h3>
                {gallery(`${name} item`, ['channels', key])}
              </div>
            ))}
          </>)}
          {panel('market', <>
            {text('Introduction', ['market', 'intro'], { long: true })}
            {media('Booth photo', ['market', 'photo'])}
            {text('Market name, city and date', ['market', 'details'])}
            <h3>Posts about the booth</h3>
            <p>Hide customer names and other private details in screenshots first.</p>
            {gallery('Screenshot', ['market', 'screenshots'])}
          </>)}
        </div>
      </div>
    </form>
  );
}
