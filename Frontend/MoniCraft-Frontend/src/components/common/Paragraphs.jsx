// Shows typed text as separate paragraphs: each press of Enter starts a new one
export default function Paragraphs({ text }) {
  const paragraphs = (text ?? '').split('\n').filter((line) => line.trim());

  return (
    <div className="paragraphs">
      {paragraphs.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  );
}
