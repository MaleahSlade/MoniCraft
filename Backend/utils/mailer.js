import nodemailer from 'nodemailer';

// Sends mail through Gmail using an app password (never the normal password)
export const sendMail = async ({ to, subject, text }) => {
  const user = process.env.GMAIL_USER;
  // Google shows app passwords in groups of four; the spaces are not part of it
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!user || !pass) throw new Error('GMAIL_USER and GMAIL_APP_PASSWORD are not set.');

  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  await transport.sendMail({ from: `"MoniCraft" <${user}>`, to, subject, text });
};
