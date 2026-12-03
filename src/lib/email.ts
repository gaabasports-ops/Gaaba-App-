import { getDb } from './db';

/**
 * Transactional email. Every message is written to the `email_log` outbox
 * (visible to the Owner in the admin dashboard). If SMTP is configured the
 * message is also delivered through it.
 */
export async function sendEmail({ to, subject, body }: { to: string; subject: string; body: string }): Promise<{ delivered: boolean }> {
  const db = getDb();
  db.prepare('INSERT INTO email_log (to_email, subject, body, kind) VALUES (?, ?, ?, ?)').run(to, subject, body, 'transactional');

  const host = process.env.SMTP_HOST;
  if (!host) return { delivered: false };

  try {
    const nodemailer = (await import('nodemailer')).default;
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined,
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'Gaaba Sport <orders@gaabasport.com>',
      to,
      subject,
      text: body,
    });
    return { delivered: true };
  } catch (err) {
    console.error('[email] SMTP delivery failed', err);
    return { delivered: false };
  }
}
