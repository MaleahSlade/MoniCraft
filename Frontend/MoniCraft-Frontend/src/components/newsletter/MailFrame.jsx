// Shows pasted newsletter code on its own, the way a mail app would:
// its CSS stays inside the frame and its scripts never run.
const BASE = '<base target="_blank">'; // links open in a new tab

const withBase = (html) => {
  const head = html.match(/<head(\s[^>]*)?>/i) ?? html.match(/<html(\s[^>]*)?>/i) ?? html.match(/<!doctype[^>]*>/i);
  if (!head) return BASE + html;
  const end = head.index + head[0].length;
  return html.slice(0, end) + BASE + html.slice(end);
};

export default function MailFrame({ html, title }) {
  return (
    <iframe
      className="mail-frame"
      title={title}
      sandbox="allow-popups allow-popups-to-escape-sandbox"
      srcDoc={withBase(html)}
    />
  );
}
