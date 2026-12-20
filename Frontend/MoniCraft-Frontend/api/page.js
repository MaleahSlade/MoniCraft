// Serves the site's index.html with the saved Home title and subtitle in the
// page title and description, so link previews (iMessage, Slack, LinkedIn,
// Google) show them. Nothing here is allowed to break the site: if anything
// goes wrong, the plain index.html is sent exactly as it is.

const DEFAULTS = {
  title: 'My Digital Terrarium',
  subtitle: 'A Living Portfolio by Maleah Slade',
};

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// fetch with a time limit so a slow backend can't hold the page up
const fetchWithTimeout = async (url, ms, options = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const withMeta = (html, title, subtitle) => {
  const pageTitle = escapeHtml(`${title} | ${subtitle}`);
  const description = escapeHtml(subtitle);
  const tags = [
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${pageTitle}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${pageTitle}" />`,
    `<meta name="twitter:description" content="${description}" />`,
  ].join('\n    ');

  // a function as the replacement so "$" in the text is never treated specially
  let out = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${pageTitle}</title>`);
  out = out.replace(/<\/head>/i, () => `    ${tags}\n  </head>`);
  return out;
};

export default async function handler(req, res) {
  const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0];
  const origin = `${proto}://${req.headers.host}`;

  // Guard against a loop: our own request for index.html is never answered by this function
  if (req.headers['x-meta-internal']) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }

  let html;
  try {
    const page = await fetchWithTimeout(`${origin}/index.html`, 4000, {
      headers: { 'x-meta-internal': '1' },
    });
    if (!page.ok) throw new Error(`index.html returned ${page.status}`);
    html = await page.text();
  } catch (err) {
    // Can't get the page itself: send the visitor to the plain file
    res.statusCode = 302;
    res.setHeader('Location', '/index.html');
    res.end();
    return;
  }

  let output = html;
  try {
    const base = (process.env.VITE_API_URL || '').replace(/\/+$/, '');
    if (base) {
      const api = await fetchWithTimeout(`${base}/home`, 2500, {
        headers: { accept: 'application/json' },
      });
      if (api.ok) {
        const data = await api.json();
        const title = (data && typeof data.title === 'string' && data.title.trim()) || DEFAULTS.title;
        const subtitle =
          (data && typeof data.subtitle === 'string' && data.subtitle.trim()) || DEFAULTS.subtitle;
        output = withMeta(html, title, subtitle);
      }
    }
  } catch (err) {
    output = html; // backend slow or down: plain page
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Shared for a minute so most visitors never wait on the backend; refreshed in the background
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
  res.end(output);
}
