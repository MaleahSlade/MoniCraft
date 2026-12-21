// Pulls a line such as "What I made: Posters, Logo" out of typed text, to show as tags
export function splitTagLine(description = '', label) {
  const pattern = new RegExp(`^\\s*${label}\\s*:(.+)$`, 'i');
  const tags = [];
  const rest = description.split('\n').filter((line) => {
    const match = line.match(pattern);
    if (match) tags.push(...match[1].split(',').map((s) => s.trim()).filter(Boolean));
    return !match;
  });
  return { text: rest.join('\n').trim(), tags };
}
