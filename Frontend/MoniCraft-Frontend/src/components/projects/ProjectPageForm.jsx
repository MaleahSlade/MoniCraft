import { useEffect, useRef, useState } from 'react';
import usesCaseStudy from '../../utils/usesCaseStudy';
import { Preview } from '../graphic/PcappEditor';
import './ProjectPageForm.css';

// Case study boxes for Web Development projects, named as their headings on the page
const STUDY_LABELS = {
  heroImage: 'Top picture link (leave empty to use the card thumbnail)',
  role: 'My role',
  collaborator: 'Collaborator',
  problem: 'The problem you were solving',
  challenge: 'What went wrong',
  tried: 'What I tried',
  fix: 'What fixed it',
  quote: 'Quote from a user or tester',
  quoteBy: 'Who said it (client name)',
  outcome: 'What happened',
  next: 'What is next',
};
const STUDY_SHORT = ['heroImage', 'role', 'collaborator', 'quoteBy'];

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

// startAt is the section to open first, so an Edit button on the page can lead straight to it
export default function ProjectPageForm({ project, startAt = 'top', onSave, onCancel, saving, error }) {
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
    ...Object.fromEntries(Object.keys(STUDY_LABELS).map((f) => [f, project.caseStudy?.[f] ?? ''])),
    iterations: (project.caseStudy?.iterations ?? []).map((i) => ({
      feedback: i.feedback ?? '',
      change: i.change ?? '',
    })),
  }));
  const isWebdev = usesCaseStudy(project); // case study boxes
  const isGraphic = !isWebdev;
  const [ideasIntro, setIdeasIntro] = useState(project.nextSteps?.intro ?? '');
  const [ideas, setIdeas] = useState(() =>
    (project.nextSteps?.items ?? []).map((i) => ({ image: i.image ?? '', title: i.title ?? '', text: i.text ?? '' }))
  );
  const changeIdea = (index, field, value) =>
    setIdeas(ideas.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  const moveIdea = (i, by) => {
    const next = [...ideas];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setIdeas(next);
  };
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

  const move = (i, by) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setBlocks(next);
  };

  const [current, setCurrent] = useState(startAt);
  const [problem, setProblem] = useState('');

  const snapshot = JSON.stringify({ form, study, graphic, ideasIntro, ideas, blocks: blocks.map(({ image, title, text, link }) => [image, title, text, link]) });
  const [initial] = useState(snapshot);
  const dirty = snapshot !== initial;

  const cancel = () => {
    if (!dirty || window.confirm('Leave without saving your changes?')) onCancel();
  };

  // The top bar sits under the site's navigation bar
  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const nav = document.querySelector('.navbar');
    if (!nav) return undefined;
    const watch = new ResizeObserver(() => setNavHeight(nav.offsetHeight));
    watch.observe(nav);
    return () => watch.disconnect();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setProblem('');
    // A missing or bad entry may be in a section that is not showing, so go to it first
    const bad = e.currentTarget.querySelector('input:invalid, textarea:invalid');
    if (bad) {
      setCurrent(bad.closest('[data-section]').dataset.section);
      setProblem('Check the highlighted box.');
      requestAnimationFrame(() => bad.reportValidity());
      return;
    }
    // Blocks left completely empty are not saved
    const sections = blocks
      .map(({ image, title, text, link }) => ({ image, title, text, link }))
      .filter((b) => b.image.trim() || b.title.trim() || b.text.trim());
    const iterations = study.iterations.filter((i) => i.feedback.trim() || i.change.trim());
    const caseStudy = isWebdev ? { ...study, iterations } : undefined;
    const nextSteps = isWebdev
      ? { intro: ideasIntro, items: ideas.filter((i) => i.image.trim() || i.title.trim() || i.text.trim()) }
      : undefined;
    onSave({ ...form, sections, caseStudy, nextSteps, graphic: isGraphic ? graphic : undefined });
  };

  const formBox = (name, label, { rows, ...props } = {}) => {
    const shared = { name, value: form[name], onChange: handleChange, ...props };
    return (
      <label>
        {label}
        {rows ? <textarea rows={rows} {...shared} /> : <input {...shared} />}
      </label>
    );
  };

  const studyBox = (field) => (
    <label key={field}>
      {STUDY_LABELS[field]}
      {STUDY_SHORT.includes(field) ? (
        <input
          type={field === 'heroImage' ? 'url' : 'text'}
          value={study[field]}
          onChange={(e) => setStudy({ ...study, [field]: e.target.value })}
        />
      ) : (
        <textarea
          rows={4}
          placeholder={STUDY_HINTS[field]}
          value={study[field]}
          onChange={(e) => setStudy({ ...study, [field]: e.target.value })}
        />
      )}
    </label>
  );

  const graphicBox = (field) => {
    const [label, hint] = GRAPHIC_FIELDS[field];
    const props = {
      value: graphic[field],
      placeholder: hint,
      onChange: (e) => setGraphic({ ...graphic, [field]: e.target.value }),
    };
    return (
      <label key={field}>
        {label}
        {SHORT_FIELDS.includes(field) ? <input {...props} /> : <textarea rows={5} {...props} />}
      </label>
    );
  };

  const formatting = (
    <p>
      Start a line with * for a bullet or 1. for a step. End a short line with : for a heading. A
      line of dashes (-----) folds away everything below it.
    </p>
  );

  const used = blocks.filter((b) => b.image.trim() || b.title.trim() || b.text.trim()).length;

  const imageBlocks = (
    <>
      <div className="pcapp-rows">
        {blocks.map((b, i) => (
          <div className="pcapp-item" key={b.key}>
            <strong>Image block {i + 1}</strong>
            {b.image && <Preview value={b.image} />}
            <label>
              Image link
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
            <div className="pcapp-item-tools">
              <button type="button" aria-label={`Move image block ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" aria-label={`Move image block ${i + 1} later`} disabled={i === blocks.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button type="button" className="pcapp-remove" onClick={() => setBlocks(blocks.filter((x) => x.key !== b.key))}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="pcapp-add" onClick={() => setBlocks([...blocks, newBlock()])}>
        Add image block
      </button>
    </>
  );

  const anyText = (...values) => values.some((value) => value.trim());

  const top = {
    id: 'top',
    name: 'Top of the page',
    filled: true,
    body: (
      <>
        {formBox('projectTitle', 'Title')}
        {formBox('projectDescription', 'Short summary (also shown on the overview card)', { rows: 4, required: true })}
        <p>
          {isWebdev
            ? 'A line such as "Tech Stack: React, Node.js" shows as "Built with" in the facts bar.'
            : 'A line such as "What I made: Flyer, Logo" shows as "What I made" in the facts bar.'}
        </p>
        {!project.newsletter &&
          formBox('projectUrl', isWebdev ? 'Live project link' : 'Live project link (optional)', {
            type: 'url',
            required: isWebdev,
          })}
        {formBox('repoUrl', 'Repository link (optional)', { type: 'url' })}
        {isWebdev && studyBox('heroImage')}
        <p>The card thumbnail is changed in Manage Projects.</p>
      </>
    ),
  };

  // In the order the headings appear on the page
  const sections = isWebdev
    ? [
        top,
        {
          id: 'facts',
          name: 'Facts bar',
          filled: anyText(study.role, study.collaborator),
          body: (
            <>
              {studyBox('role')}
              {studyBox('collaborator')}
              <p>
                "Built with" comes from the Tech Stack line under Top of the page. "Skills" comes
                from a "Skills demonstrated:" line under About the Project.
              </p>
            </>
          ),
        },
        { id: 'problem', name: 'The Problem', filled: anyText(study.problem), body: studyBox('problem') },
        {
          id: 'about',
          name: 'About the Project',
          filled: anyText(form.pageDescription),
          body: (
            <>
              {formatting}
              {formBox('pageDescription', 'Project description', { rows: 18 })}
            </>
          ),
        },
        {
          id: 'feedback',
          name: 'Feedback and Changes',
          filled: iterations.some((item) => anyText(item.feedback, item.change)),
          body: (
            <>
              <div className="pcapp-rows">
                {iterations.map((item, i) => (
                  <div className="pcapp-item" key={i}>
                    <label>
                      What I Struggled With
                      <textarea rows={3} placeholder="Something you struggled with" value={item.feedback} onChange={(e) => changeIteration(i, 'feedback', e.target.value)} />
                    </label>
                    <label>
                      What I changed
                      <textarea rows={3} placeholder="The change you made, and whether it helped" value={item.change} onChange={(e) => changeIteration(i, 'change', e.target.value)} />
                    </label>
                  </div>
                ))}
              </div>
              <button type="button" className="pcapp-add" onClick={() => setStudy({ ...study, iterations: [...iterations, { feedback: '', change: '' }] })}>
                Add feedback and change
              </button>
            </>
          ),
        },
        {
          id: 'hardest',
          name: 'The Hardest Part',
          filled: anyText(study.challenge, study.tried, study.fix),
          body: ['challenge', 'tried', 'fix'].map(studyBox),
        },
        {
          id: 'images',
          name: 'Images',
          count: used,
          body: (
            <>
              <p>The picture at the top is set under Top of the page. Blocks without a picture link are not shown.</p>
              {imageBlocks}
            </>
          ),
        },
        {
          id: 'result',
          name: 'The Result',
          filled: anyText(study.quote, study.quoteBy, study.outcome, study.next),
          body: ['quote', 'quoteBy', 'outcome', 'next'].map(studyBox),
        },
        {
          id: 'next-steps',
          name: "Where I'd take it next",
          filled: anyText(ideasIntro) || ideas.length > 0,
          body: (
            <>
              <label>
                Introduction
                <textarea rows={3} placeholder="Say whether these are concepts or already built" value={ideasIntro} onChange={(e) => setIdeasIntro(e.target.value)} />
              </label>
              <div className="pcapp-rows">
                {ideas.map((item, i) => (
                  <div className="pcapp-item" key={i}>
                    <strong>Idea {i + 1}</strong>
                    {item.image && <Preview value={item.image} />}
                    <label>
                      Mockup image link
                      <input type="url" value={item.image} onChange={(e) => changeIdea(i, 'image', e.target.value)} />
                    </label>
                    <label>
                      Heading
                      <input value={item.title} onChange={(e) => changeIdea(i, 'title', e.target.value)} />
                    </label>
                    <label>
                      Text
                      <textarea rows={3} value={item.text} onChange={(e) => changeIdea(i, 'text', e.target.value)} />
                    </label>
                    <div className="pcapp-item-tools">
                      <button type="button" aria-label={`Move idea ${i + 1} earlier`} disabled={i === 0} onClick={() => moveIdea(i, -1)}>
                        ↑
                      </button>
                      <button type="button" aria-label={`Move idea ${i + 1} later`} disabled={i === ideas.length - 1} onClick={() => moveIdea(i, 1)}>
                        ↓
                      </button>
                      <button type="button" className="pcapp-remove" onClick={() => setIdeas(ideas.filter((_, n) => n !== i))}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="pcapp-add" onClick={() => setIdeas([...ideas, { image: '', title: '', text: '' }])}>
                Add idea
              </button>
            </>
          ),
        },
      ]
    : [
        top,
        { id: 'facts', name: 'Facts bar', filled: anyText(graphic.client, graphic.role), body: ['client', 'role'].map(graphicBox) },
        {
          id: 'purpose',
          name: 'The purpose',
          filled: anyText(form.pageDescription),
          body: (
            <>
              {formatting}
              {formBox('pageDescription', 'The purpose', { rows: 14 })}
            </>
          ),
        },
        {
          id: 'process',
          name: 'How I made it',
          filled: anyText(graphic.process),
          body: (
            <>
              {formatting}
              {graphicBox('process')}
            </>
          ),
        },
        {
          id: 'images',
          name: 'The work',
          count: used,
          body: (
            <>
              <p>
                The large main picture is the card thumbnail. A block with words but no picture
                shows as its own heading under How I made it.
              </p>
              {imageBlocks}
            </>
          ),
        },
        {
          id: 'feedback',
          name: 'Client feedback',
          filled: anyText(graphic.quote, graphic.quoteBy, graphic.request, graphic.response),
          body: ['quote', 'quoteBy', 'request', 'response'].map(graphicBox),
        },
      ];

  return (
    <form className="project-page-form pcapp-editor" onSubmit={handleSubmit} noValidate style={{ '--nav': `${navHeight}px` }}>
      <div className="pcapp-bar">
        <h1>Edit project page</h1>
        <span role="status">{dirty ? 'Unsaved changes' : ''}</span>
        <button type="button" onClick={cancel} disabled={saving}>Cancel</button>
        <button type="submit" className="pcapp-save" disabled={saving}>
          {saving ? 'Saving...' : 'Save page'}
        </button>
        {(problem || error) && <p role="alert">{problem || error}</p>}
      </div>

      <div className="pcapp-layout">
        <nav className="pcapp-side" aria-label="Page sections">
          {sections.map(({ id, name, filled, count }) => (
            <button type="button" key={id} aria-pressed={current === id} onClick={() => setCurrent(id)}>
              <span>{name}</span>
              <small>{count ?? (filled ? '' : 'Empty')}</small>
            </button>
          ))}
        </nav>
        <label className="pcapp-pick">
          Section
          <select value={current} onChange={(e) => setCurrent(e.target.value)}>
            {sections.map(({ id, name }) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>

        <div className="pcapp-panels">
          {sections.map(({ id, name, body }) => (
            <section className="pcapp-panel" key={id} data-section={id} hidden={current !== id}>
              <h2>{name}</h2>
              {body}
            </section>
          ))}
        </div>
      </div>
    </form>
  );
}
