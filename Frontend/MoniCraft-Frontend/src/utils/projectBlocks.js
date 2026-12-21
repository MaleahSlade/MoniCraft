// Turns typed text into headings, lists and paragraphs.
//   "Key Features:"  -> heading
//   "* item"         -> bulleted list
//   "1. step"        -> numbered list
//   "-----"          -> everything below goes into a fold-out section,
//                       titled by its first line
export function toBlocks(text = '') {
  const blocks = [];
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const bullet = line.match(/^[*•-]\s+(.+)$/);
    const step = line.match(/^(\d+)\.\s+(.+)$/);
    const last = blocks.at(-1);

    if (bullet) {
      if (last?.type === 'ul') last.items.push(bullet[1]);
      else blocks.push({ type: 'ul', items: [bullet[1]] });
    } else if (step) {
      if (last?.type === 'ol') last.items.push(step[2]);
      else blocks.push({ type: 'ol', start: Number(step[1]), items: [step[2]] });
    } else if (line.endsWith(':') && line.length <= 40) {
      blocks.push({ type: 'heading', text: line.slice(0, -1) });
    } else {
      blocks.push({ type: 'p', text: line });
    }
  }
  return blocks;
}

export function splitFoldOut(text = '') {
  const lines = text.split('\n');
  const at = lines.findIndex((line) => /^\s*-{5,}\s*$/.test(line));
  if (at === -1) return { main: text, foldTitle: '', fold: '' };

  const rest = lines.slice(at + 1).filter((line) => line.trim());
  return {
    main: lines.slice(0, at).join('\n'),
    foldTitle: rest[0]?.trim() ?? '',
    fold: rest.slice(1).join('\n'),
  };
}
