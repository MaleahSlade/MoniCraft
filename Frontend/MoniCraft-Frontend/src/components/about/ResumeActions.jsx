import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getResumeInfo, uploadResume, removeResume } from '../../api/aboutApi';

const FILE_URL = `${import.meta.env.VITE_API_URL}/about/resume`;

// Browsers can't show Word files themselves, so those open in Microsoft's online viewer
const viewLink = ({ contentType, updatedAt }) => {
  const url = `${FILE_URL}?v=${encodeURIComponent(updatedAt)}`;
  return /word/.test(contentType)
    ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`
    : url;
};

// The row of buttons on About Me: resume first, then whatever is passed in
export default function ResumeActions({ children }) {
  const { isOwner } = useAuth();
  const [resume, setResume] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  useEffect(() => {
    let ignore = false;
    getResumeInfo()
      .then((data) => {
        if (!ignore) setResume(data);
      })
      .catch(() => {}); // the rest of the page still works without it
    return () => {
      ignore = true;
    };
  }, []);

  const run = async (action, failed) => {
    setError('');
    setBusy(true);
    try {
      setResume(await action());
    } catch (err) {
      setError(err.response?.data?.message || failed);
    } finally {
      setBusy(false);
    }
  };

  const choose = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // so the same file can be picked again
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('The file must be 5 MB or smaller.');
      return;
    }
    run(() => uploadResume(file), 'Could not upload the resume.');
  };

  const remove = () => {
    if (!window.confirm('Remove your resume from the page?')) return;
    run(async () => {
      await removeResume();
      return null;
    }, 'Could not remove the resume.');
  };

  return (
    <>
      <div className="about-actions">
        {resume && (
          <>
            <a className="cta-button" href={viewLink(resume)} target="_blank" rel="noopener noreferrer">
              View Resume
            </a>
            <a className="cta-button" href={`${FILE_URL}?download=1`}>
              Download Resume
            </a>
          </>
        )}
        {children}
      </div>

      {isOwner && (
        <div className="resume-admin">
          <input ref={input} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={choose} hidden />
          <button type="button" className="btn-link" onClick={() => input.current.click()} disabled={busy}>
            {busy ? 'Working...' : resume ? 'Replace Resume' : 'Upload Resume'}
          </button>
          {resume && (
            <button type="button" className="btn-link" onClick={remove} disabled={busy}>
              Remove Resume
            </button>
          )}
          <p>{resume ? `Current file: ${resume.fileName}` : 'PDF, DOC, DOCX, JPEG or PNG, up to 5 MB.'}</p>
          {error && <p role="alert" className="form-error">{error}</p>}
        </div>
      )}
    </>
  );
}
