import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
export const resend = apiKey ? new Resend(apiKey) : null;

export async function sendEmail(opts: { to: string; subject: string; react: React.ReactElement }) {
  if (!resend) {
    console.log("[email skipped — RESEND_API_KEY not set]", opts.to, opts.subject);
    return { skipped: true };
  }
  return resend.emails.send({
    from: process.env.EMAIL_FROM || "noreply@example.com",
    to: opts.to,
    subject: opts.subject,
    react: opts.react,
  });
}
