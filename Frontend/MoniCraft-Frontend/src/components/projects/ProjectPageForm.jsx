import { useRef, useState } from 'react';

// Optional case study boxes for Web Development projects
const STUDY_FIELDS = {
  heroImage: 'Top image URL (leave empty to use the card thumbnail)',
  role: 'My role',
  collaborator: 'Collaborator',
  problem: 'The problem you were solving',
  challenge: 'Hardest part: what went wrong',
  tried: 'Hardest part: what I tried',
  fix: 'Hardest part: what fixed it',
  quote: 'Quote from a user or tester',
  quoteBy: 'Client name (who said the quote)',
  outcome: 'What happened',
  next: 'What is next',
};

const STUDY_HINTS = {
  problem: 'What you wanted to solve, in one or two sentences. What was your user finding hard, and why did the existing options not work for them?',
  challenge: 'The thing that was hardest to get working',
  tried: 'Your attempts, including any that missed',
  fix: 'The fix, and how you knew it worked',
  quote: '"A short quote from your user or tester"',
  outcome: 'What you saw: how long they used it, what they came back to, what improved',
  next: 'What they asked for next, or what you would change',
};

// Optional boxes for Graphic Design projects: [label, hint]
const GRAPHIC_FIELDS = {
  client: ['Client'],
  role: ['My role'],
  process: ['How I made it', 'The brief, sketches or references, the choices you made and why, and what changed between drafts'],
  quote: ['Client quote', "The client's main quote, in their words"],
  quoteBy: ['Who said it (name, role or business)'],
  request: ['What they asked me to change'],
  response: ['What I did', 'Your revision and the result'],
};
const SHORT_FIELDS = ['client', 'role', 'quoteBy'];

export default function ProjectPageForm({ project, onSave, onCancel, saving, error }) {
  const nextKey = useRef(0);
  const newBlock = (s = {}) => ({
    key: nextKey.current++,
    image: s.image ?? '',
    title: s.title ?? '',
    text: s.text ?? '',
    link: s.link ?? '',
  });

  const [form, setForm] = useState({
    projectTitle: project.projectTitle ?? '',
    projectDescription: project.projectDescription ?? '',
    pageDescription: project.pageDescription ?? '',
    projectUrl: project.projectUrl ?? '',
    repoUrl: project.repoUrl ?? '',
  });
  const [blocks, setBlocks] = useState(() =>
    project.sections?.length ? project.sections.map(newBlock) : [newBlock()]
  );

  const [study, setStudy] = useState(() => ({
    ...Object.fromEntries(Object.keys(STUDY_FIELDS).map((f) => [f, project.caseStudy?.[f] ?? ''])),
    iterations: (project.caseStudy?.iterations ?? []).map((i) => ({
      feedback: i.feedback ?? '',
      change: i.change ?? '',
    })),
  }));
  const isGraphic = project.category === 'graphicart';
  const [graphic, setGraphic] = useState(() =>
    Object.fromEntries(Object.keys(GRAPHIC_FIELDS).map((f) => [f, project.graphic?.[f] ?? '']))
  );
  // Always offer one empty feedback and change pair
  const iterations = study.iterations.length ? study.iterations : [{ feedback: '', change: '' }];

  const changeIteration = (index, field, value) =>
    setStudy({
      ...study,
      iterations: iterations.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const changeBlock = (key, field, value) =>
    setBlocks(blocks.map((b) => (b.key === key ? { ...b, [field]: value } : b)));

  const moveUp = (i) => {
    const next = [...blocks];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setBlocks(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Blocks left completely empty are not saved
    const sections = blocks
      .map(({ image, title, text, link }) => ({ image, title, text, link }))
      .filter((b) => b.image.trim() || b.title.trim() || b.text.trim());
    const iterations = study.iterations.filter((i) => i.feedback.trim() || i.change.trim());
    const caseStudy = project.category === 'webdev' ? { ...study, iterations } : undefined;
    onSave({ ...form, sections, caseStudy, graphic: isGraphic ? graphic : undefined });
  };

  return (
    <form className="project-page-form" onSubmit={handleSubmit}>
      <h1>Edit project page</h1>

      <label>
        Title
        <input name="projectTitle" value={form.projectTitle} onChange={handleChange} />
      </label>

      <label>
        Short summary (also shown on the overview card)
        {isGraphic && '. A line such as "What I made: Flyer, Logo" lists what you made.'}
        <textarea
          name="projectDescription"
          value={form.projectDescription}
          onChange={handleChange}
          rows={3}
          required
        />
      </label>

      <label>
        {isGraphic ? 'The purpose' : 'Project description'}
        <textarea
          name="pageDescription"
          value={form.pageDescription}
          onChange={handleChange}
          rows={8}
        />
      </label>

      {!project.newsletter && (
        <label>
          Live project link {project.category === 'webdev' ? '' : '(optional)'}
          <input
            type="url"
            name="projectUrl"
            value={form.projectUrl}
            onChange={handleChange}
            required={project.category === 'webdev'}
          />
        </label>
      )}

      <label>
        Repository link (optional)
        <input type="url" name="repoUrl" value={form.repoUrl} onChange={handleChange} />
      </label>

      {project.category === 'webdev' && (
        <fieldset>
          <legend>Case study (optional, empty boxes are not shown)</legend>
          <p>
            In the project description, start a line with * for a bullet or 1. for a step. End a
            short line with : for a heading. A line of dashes (-----) folds away everything below it.
          </p>
          {Object.entries(STUDY_FIELDS).map(([field, label]) => (
            <label key={field}>
              {label}
              {field === 'heroImage' || field === 'role' || field === 'collaborator' || field === 'quoteBy' ? (
                <input
                  type={field === 'heroImage' ? 'url' : 'text'}
                  value={study[field]}
                  onChange={(e) => setStudy({ ...study, [field]: e.target.value })}
                />
              ) : (
                <textarea
                  rows={3}
                  placeholder={STUDY_HINTS[field]}
                  value={study[field]}
                  onChange={(e) => setStudy({ ...study, [field]: e.target.value })}
                />
              )}
            </label>
          ))}
          {iterations.map((item, i) => (
            <div key={i}>
              <label>
                Feedback {i + 1}
                <textarea rows={2} placeholder="Something they struggled with, in their words if you have them" value={item.feedback} onChange={(e) => changeIteration(i, 'feedback', e.target.value)} />
              </label>
              <label>
                What I changed
                <textarea rows={2} placeholder="The change you made, and whether it helped" value={item.change} onChange={(e) => changeIteration(i, 'change', e.target.value)} />
              </label>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setStudy({ ...study, iterations: [...iterations, { feedback: '', change: '' }] })}
          >
            Add feedback and change
          </button>
        </fieldset>
      )}

      {isGraphic && (
        <fieldset>
          <legend>Project story (optional, empty boxes are not shown to visitors)</legend>
          {Object.entries(GRAPHIC_FIELDS).map(([field, [label, hint]]) => {
            const props = {
              value: graphic[field],
              placeholder: hint,
              onChange: (e) => setGraphic({ ...graphic, [field]: e.target.value }),
            };
            return (
              <label key={field}>
                {label}
                {SHORT_FIELDS.includes(field) ? <input {...props} /> : <textarea rows={3} {...props} />}
              </label>
            );
          })}
        </fieldset>
      )}

      {blocks.map((b, i) => (
        <fieldset key={b.key}>
          <legend>Image block {i + 1}</legend>
          <label>
            Image URL
            <input type="url" value={b.image} onChange={(e) => changeBlock(b.key, 'image', e.target.value)} />
          </label>
          <label>
            Image title
            <input value={b.title} onChange={(e) => changeBlock(b.key, 'title', e.target.value)} />
          </label>
          <label>
            Text
            <textarea value={b.text} rows={4} onChange={(e) => changeBlock(b.key, 'text', e.target.value)} />
          </label>
          {isGraphic && (
            <label>
              Link when clicked (optional, leave empty to open the full-size image)
              <input type="url" value={b.link} onChange={(e) => changeBlock(b.key, 'link', e.target.value)} />
            </label>
          )}
          <div className="form-actions">
            {i > 0 && (
              <button type="button" onClick={() => moveUp(i)}>Move up</button>
            )}
            <button type="button" onClick={() => setBlocks(blocks.filter((x) => x.key !== b.key))}>
              Remove block
            </button>
          </div>
        </fieldset>
      ))}

      <button type="button" onClick={() => setBlocks([...blocks, newBlock()])}>
        Add image block
      </button>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save page'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
