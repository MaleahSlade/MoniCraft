import { toBlocks } from '../../utils/projectBlocks';

// Shows typed text as headings, lists (bullets become separate boxes) and paragraphs
export default function Blocks({ text }) {
  return toBlocks(text).map((b, i) => {
    if (b.type === 'heading') return <h2 key={i}>{b.text}</h2>;
    if (b.type === 'ul') {
      return (
        <ul className="case-cards" key={i}>
          {b.items.map((item, n) => <li key={n}>{item}</li>)}
        </ul>
      );
    }
    if (b.type === 'ol') {
      return (
        <ol start={b.start} key={i}>
          {b.items.map((item, n) => <li key={n}>{item}</li>)}
        </ol>
      );
    }
    return <p key={i}>{b.text}</p>;
  });
}
