import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionsContext';
import { getArt, deleteArt, saveArtOrder, artSrc } from '../api/artApi';
import { ART_CATEGORIES, artName } from '../constants/artCategories';
import ArtForm from '../components/art/ArtForm';
import ArtViewer from '../components/art/ArtViewer';
import PictureFrame from '../components/art/PictureFrame';
import Paragraphs from '../components/common/Paragraphs';
import { PageHeader, PageAbout, BackHome } from '../components/common/PageSections';
import ReorderProjects from '../components/projects/ReorderProjects';
import { splitDescription } from '../utils/landingText';
import './FineArt.css';

const NARROW = '(max-width: 800px)';

export default function FineArt() {
  const { isOwner } = useAuth();
  const { loading: textLoading, getDescription } = useSections();
  const { about } = splitDescription(getDescription('fineart'));
  const [pieces, setPieces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewing, setViewing] = useState(null); // position in the shown list
  const [editing, setEditing] = useState(null); // 'new', a piece, or null
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);

  useEffect(() => {
    document.body.dataset.theme = 'fineart';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let ignore = false;
    getArt()
      .then((data) => {
        if (!ignore) setPieces(data);
      })
      .catch(() => {
        if (!ignore) setError('Could not load the artwork.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const shown = filter === 'all' ? pieces : pieces.filter((p) => p.category === filter);
  // Deal the pieces into columns left to right, so your order reads across the page
  const count = narrow ? 2 : 3;
  const columns = Array.from({ length: count }, (_, c) => shown.filter((_, i) => i % count === c));

  const saved = (piece) => {
    setPieces((list) =>
      list.some((p) => p._id === piece._id)
        ? list.map((p) => (p._id === piece._id ? piece : p))
        : [piece, ...list]
    );
    setEditing(null);
  };

  const remove = async (piece) => {
    if (!window.confirm(`Delete "${artName(piece)}"? This cannot be undone.`)) return;
    setError('');
    try {
      await deleteArt(piece._id);
      setPieces((list) => list.filter((p) => p._id !== piece._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the piece.');
    }
  };

  const edit = (piece) => {
    setEditing(piece);
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="art-page">
      <PageHeader section="fineart" />

      {isOwner &&
        (editing ? (
          <ArtForm
            key={editing === 'new' ? 'new' : editing._id}
            piece={editing === 'new' ? null : editing}
            onSaved={saved}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <div className="art-owner">
            <button type="button" className="art-button" onClick={() => setEditing('new')}>Add a piece</button>
          </div>
        ))}

      <ReorderProjects
        label="Reorder pieces"
        save={saveArtOrder}
        projects={pieces.map((p) => ({ ...p, projectTitle: artName(p), projectThumbnail: artSrc(p.image) }))}
        onSaved={setPieces}
      />

      <div className="art-filters" role="group" aria-label="Show">
        {[['all', 'All'], ...Object.entries(ART_CATEGORIES)].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="art-button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}
      {loading && <p>Loading artwork...</p>}
      {!loading && !error && shown.length === 0 && <p>Nothing here yet. Check back soon!</p>}

      <div className="art-grid">
        {columns.map((column, c) => (
          <div className="art-column" key={c}>
            {column.map((piece) => (
              <figure key={piece._id}>
                <PictureFrame position={shown.indexOf(piece)}>
                  <button type="button" className="art-open" onClick={() => setViewing(shown.indexOf(piece))}>
                    <img src={artSrc(piece.image)} alt={artName(piece)} loading="lazy" />
                  </button>
                </PictureFrame>
                {(piece.title || piece.caption) && (
                  <figcaption>
                    {piece.title && <strong>{piece.title}</strong>}
                    {piece.caption && <span>{piece.caption}</span>}
                  </figcaption>
                )}
                {isOwner && (
                  <div className="art-owner">
                    <button type="button" className="btn-link" onClick={() => edit(piece)}>Edit</button>
                    <button type="button" className="btn-link" onClick={() => remove(piece)}>Delete</button>
                  </div>
                )}
              </figure>
            ))}
          </div>
        ))}
      </div>

      {viewing !== null && shown[viewing] && (
        <ArtViewer pieces={shown} index={viewing} onMove={setViewing} onClose={() => setViewing(null)} />
      )}

      {!textLoading && (
        <PageAbout>
          {about && (
            <>
              <h2>How it informs my design</h2>
              <Paragraphs text={about} />
            </>
          )}
          <Link to="/graphic-design" className="page-button">
            See my design work →
          </Link>
        </PageAbout>
      )}

      <BackHome />
    </section>
  );
}
