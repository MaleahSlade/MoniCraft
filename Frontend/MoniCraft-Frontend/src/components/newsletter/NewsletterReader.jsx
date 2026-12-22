import { useEffect, useState } from 'react';
import { getIssue, getIssues } from '../../api/newsletterApi';
import MailFrame from './MailFrame';
import { formatDate, SENDER } from './constants';

export default function NewsletterReader() {
  const [issues, setIssues] = useState(null);
  const [selected, setSelected] = useState(null); // id of the open issue
  const [opened, setOpened] = useState(false); // phones: list first, then the message
  const [loaded, setLoaded] = useState({}); // id -> full issue
  const [error, setError] = useState('');

  useEffect(() => {
    getIssues()
      .then((data) => {
        setIssues(data);
        setSelected(data[0]?._id ?? null);
      })
      .catch(() => setError('Could not load the newsletter.'));
  }, []);

  useEffect(() => {
    if (!selected || loaded[selected]) return;
    getIssue(selected)
      .then((issue) => setLoaded((all) => ({ ...all, [issue._id]: issue })))
      .catch(() => setError('Could not load that issue.'));
  }, [selected, loaded]);

  if (!issues) {
    return error ? <p role="alert" className="form-error">{error}</p> : <p>Loading issues...</p>;
  }
  if (issues.length === 0) return <p>No issues have been published yet.</p>;

  const current = issues.find((i) => i._id === selected);
  const full = loaded[selected];

  const open = (id) => {
    setError('');
    setSelected(id);
    setOpened(true);
  };

  return (
    <div className={opened ? 'mail is-open' : 'mail'}>
      <div className="mail-bar">
        <strong>Mail</strong>
        <span>Inbox · {issues.length} {issues.length === 1 ? 'issue' : 'issues'}</span>
      </div>
      <div className="mail-panes">
        <nav className="mail-list" aria-label="Newsletter issues">
          {issues.map((i) => (
            <button type="button" key={i._id} aria-current={i._id === selected} onClick={() => open(i._id)}>
              <span className="mail-row">
                <span>{SENDER}</span>
                <span>{formatDate(i.date, { month: 'short', day: 'numeric' })}</span>
              </span>
              <span className="mail-subject">{i.subject}</span>
              {i.preview && <span className="mail-preview">{i.preview}</span>}
            </button>
          ))}
        </nav>
        <article className="mail-message">
          <div className="mail-head">
            <button type="button" className="mail-back" onClick={() => setOpened(false)}>← Inbox</button>
            <h2>{current.subject}</h2>
            <div className="mail-from">
              <span className="mail-avatar" aria-hidden="true">MS</span>
              <div>
                <strong>{SENDER}</strong>
                <span>To: Subscribers</span>
              </div>
              <span>{formatDate(current.date)}</span>
            </div>
          </div>
          {error && <p role="alert" className="form-error">{error}</p>}
          {full ? <MailFrame html={full.html} title={full.subject} /> : <p className="mail-wait">Opening...</p>}
        </article>
      </div>
    </div>
  );
}
