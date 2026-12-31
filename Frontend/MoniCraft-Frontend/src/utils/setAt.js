// A copy of the page with one value changed, for example at ['campaign', 'goal']
export default function setAt(target, [key, ...rest], value) {
  const copy = Array.isArray(target) ? [...target] : { ...target };
  copy[key] = rest.length ? setAt(copy[key], rest, value) : value;
  return copy;
}
