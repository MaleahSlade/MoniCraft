export const NEWSLETTER_PATH = '/newsletter/ms447';
export const NEWSLETTER_TITLE = 'MS 447 Weekly PTA Newsletter';
export const SENDER = 'Maleah M. Slade';

// "2026-12-21" -> "Mon, Dec 21" (read as a calendar day, so time zones can't shift it)
export const formatDate = (date, options = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
