// Turns the typed text on the Web Development page into the pieces the layout needs.

// The description may end with a toolkit:
//   MY TOOLKIT
//   Frontend Development:
//   JavaScript, React
// If it doesn't follow that pattern, all of it is shown as the introduction.
export function splitToolkit(description = '') {
  const lines = description.split('\n');
  const start = lines.findIndex((line) => /^\s*my toolkit\s*:?\s*$/i.test(line));
  const everything = { intro: description, groups: [] };
  if (start === -1) return everything;

  const groups = [];
  for (const line of lines.slice(start + 1).map((l) => l.trim()).filter(Boolean)) {
    if (line.endsWith(':')) {
      groups.push({ name: line.slice(0, -1), skills: [] });
    } else if (groups.length) {
      groups.at(-1).skills.push(...line.split(',').map((s) => s.trim()).filter(Boolean));
    } else {
      return everything;
    }
  }
  if (!groups.length) return everything;

  return { intro: lines.slice(0, start).join('\n').trim(), groups };
}

// Pulls a "Tech Stack: ..." line out of a project description, to show as tags
export function splitTechStack(description = '') {
  const tech = [];
  const rest = description.split('\n').filter((line) => {
    const match = line.match(/^\s*tech stack\s*:(.+)$/i);
    if (match) tech.push(...match[1].split(',').map((s) => s.trim()).filter(Boolean));
    return !match;
  });
  return { text: rest.join('\n').trim(), tech };
}
