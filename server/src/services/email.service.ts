import { env } from '../config/env.js';

export interface EmailSendResult {
  delivered: boolean;
  configured: boolean;
}

export function isEmailProviderConfigured(): boolean {
  return (
    env.emailProvider === 'resend' &&
    Boolean(env.emailApiKey) &&
    Boolean(env.emailFrom)
  );
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  if (!isEmailProviderConfigured()) {
    console.warn(
      '[Email] Outbound email provider is not configured (EMAIL_PROVIDER=resend, EMAIL_API_KEY, EMAIL_FROM).'
    );
    return { delivered: false, configured: false };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.emailApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      console.error(
        `[Email] Failed to send email via Resend (HTTP ${response.status}).`
      );
      return { delivered: false, configured: true };
    }

    return { delivered: true, configured: true };
  } catch (err) {
    console.error(
      '[Email] Network error while sending email:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return { delivered: false, configured: true };
  }
}

export async function sendVerificationEmail(params: {
  to: string;
  displayName: string;
  verifyUrl: string;
}): Promise<EmailSendResult> {
  const safeName = params.displayName.replace(/[<>]/g, '');
  const subject = 'Verify your GameVerseX email address';
  const text = `Hi ${safeName},\n\nPlease verify your GameVerseX account email by opening this link (valid for 24 hours):\n${params.verifyUrl}\n\nIf you did not create this account, you can safely ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; max-width: 520px; margin: 0 auto;">
      <h2>Verify your GameVerseX account</h2>
      <p>Hi ${safeName},</p>
      <p>Please verify your email address by clicking the button below. This link expires in 24 hours.</p>
      <p style="margin: 24px 0;">
        <a href="${params.verifyUrl}" style="background:#18a0fb;color:#ffffff;padding:10px 20px;text-decoration:none;border-radius:8px;font-weight:600;">
          Verify Email Address
        </a>
      </p>
      <p style="font-size:12px;color:#6b7280;">If you did not create a GameVerseX account, you can safely ignore this email.</p>
    </div>
  `;

  return sendViaResend({ to: params.to, subject, html, text });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  displayName: string;
  resetUrl: string;
}): Promise<EmailSendResult> {
  const safeName = params.displayName.replace(/[<>]/g, '');
  const subject = 'Reset your GameVerseX password';
  const text = `Hi ${safeName},\n\nWe received a request to reset your GameVerseX password. Open this link within 1 hour to set a new password:\n${params.resetUrl}\n\nIf you did not request a password reset, you can safely ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; max-width: 520px; margin: 0 auto;">
      <h2>Reset your GameVerseX password</h2>
      <p>Hi ${safeName},</p>
      <p>Click the button below to choose a new password. This single-use link expires in 1 hour.</p>
      <p style="margin: 24px 0;">
        <a href="${params.resetUrl}" style="background:#18a0fb;color:#ffffff;padding:10px 20px;text-decoration:none;border-radius:8px;font-weight:600;">
          Reset Password
        </a>
      </p>
      <p style="font-size:12px;color:#6b7280;">If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;

  return sendViaResend({ to: params.to, subject, html, text });
}
