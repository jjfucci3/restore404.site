import "server-only";
import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  throw new Error("Missing RESEND_API_KEY environment variable");
}

if (!process.env.LEAD_TO_EMAIL) {
  throw new Error("Missing LEAD_TO_EMAIL environment variable");
}

if (!process.env.LEAD_FROM_EMAIL) {
  throw new Error("Missing LEAD_FROM_EMAIL environment variable");
}

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLeadNotification(email: string): Promise<void> {
  const timestamp = new Date().toISOString();

  const result = await resend.emails.send({
    from: process.env.LEAD_FROM_EMAIL!,
    to: process.env.LEAD_TO_EMAIL!,
    subject: "New Restore404 lead",
    text: `New lead: ${email}\nTimestamp: ${timestamp}`,
  });

  if (result.error) {
    console.error("Resend API error:", result.error);
    throw new Error(`Failed to send email: ${JSON.stringify(result.error)}`);
  }

  console.log("Email sent successfully:", result.data?.id);
}

