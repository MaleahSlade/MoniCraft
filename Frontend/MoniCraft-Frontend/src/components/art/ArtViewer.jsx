import { useEffect, useRef } from 'react';
import { artSrc } from '../../api/artApi';
import { artName } from '../../constants/artCategories';

// The large view. A <dialog> handles focus and the Escape key
export default function ArtViewer({ pieces, index, onMove, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const piece = pieces[index];
  const step = (by) => onMove((index + by + pieces.length) % pieces.length);

  const handleKey = (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  };

  return (
    <dialog ref={dialog} className="art-viewer" onClose={onClose} onKeyDown={handleKey} aria-label={artName(piece)}>
      <div className="art-viewer-frame">
        <img src={artSrc(piece.image)} alt={artName(piece)} />
      </div>
      {piece.title && <h2>{piece.title}</h2>}
      {piece.caption && <p>{piece.caption}</p>}
      <div className="art-viewer-buttons">
        {pieces.length > 1 && <button type="button" onClick={() => step(-1)}>← Previous</button>}
        {pieces.length > 1 && <button type="button" onClick={() => step(1)}>Next →</button>}
        <button type="button" onClick={() => dialog.current.close()}>Close</button>
      </div>
    </dialog>
  );
}
