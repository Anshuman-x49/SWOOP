import env from "../config/env.js";

/**
 * Sends a passwordless verification code to a user through Brevo.
 *
 * @param to - Recipient email address.
 * @param otp - Verification code included in the email.
 * @throws When the Brevo API rejects the email request.
 */
export async function sendOtpEmail(to: string, otp: string) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.brevoKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: env.brevoFromName, email: env.brevoFromEmail },
      to: [{ email: to }],
      subject: "Your SWOOP verification code",
      htmlContent: `<p>Your verification code is <b>${otp}</b>. It expires in 5 minutes.</p>`,
    }),
  });

  if (!res.ok) {
    throw new Error(`Brevo send failed (${res.status}): ${await res.text()}`);
  }
}
