// A page's shape: 's' is text, 'n' is a percentage, 'b' is yes or no, [x] is a list of x
// Keeps only what the page knows about, so a bad request cannot break it
export default function fit(value, shape) {
  if (shape === 'b') return value === true;
  if (shape === 's') return typeof value === 'string' ? value.slice(0, 5000) : '';
  if (shape === 'n') return Math.min(100, Math.max(0, Number(value) || 0));
  if (Array.isArray(shape)) {
    return Array.isArray(value) ? value.slice(0, 60).map((item) => fit(item, shape[0])) : [];
  }
  return Object.fromEntries(Object.entries(shape).map(([key, part]) => [key, fit(value?.[key], part)]));
}
