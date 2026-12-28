// Turns typed text on the Web Development, Graphic Design and Studio Practice pages into the pieces the layout needs.

// The description may end with a toolkit:
//   MY TOOLKIT
//   Frontend Development:
//   JavaScript, React
// If it doesn't follow that pattern, all of it is shown as the introduction.
function splitToolkit(description) {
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

// The first sentence goes at the top of the page (lead); the rest goes near the bottom (about)
export function splitDescription(description = '') {
  const { intro, groups } = splitToolkit(description);
  const [, lead = intro, about = ''] = intro.trim().match(/^(.+?[.!?])(?:\s+(?=[A-Z])([\s\S]*))?$/) ?? [];
  return { lead, about: about.trim(), groups };
}

// A short name for the banner: "Name: the rest", or "The Long Name (NAME)"
export function splitTitle(title = '') {
  const acronym = title.match(/^(?:The\s+)?(.+?)\s*\(([^)]+)\)\s*$/);
  if (acronym) return { name: acronym[2], subtitle: acronym[1] };
  const [, name = title, subtitle = ''] = title.match(/^([^:]+):\s*(.+)$/) ?? [];
  return { name, subtitle };
}
