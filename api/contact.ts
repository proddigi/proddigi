import type { Request, Response } from "express";

interface ContactSubmission {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

class ContactDeliveryError extends Error {
  statusCode: 502 | 503;

  constructor(statusCode: 502 | 503, message: string) {
    super(message);
    this.name = "ContactDeliveryError";
    this.statusCode = statusCode;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROJECT_LABELS: Record<string, string> = {
  meetings: "Meetings & Events",
  interviews: "Interviews & Filmed messages",
  campaigns: "Campaigns & Launches",
  training: "Training & Education",
  photography: "Event Photography",
  other: "Other",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseContactSubmission(value: unknown): ContactSubmission | null {
  if (!isRecord(value)) return null;

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim() : "";
  const projectType = typeof value.projectType === "string" ? value.projectType : "";
  const message = typeof value.message === "string" ? value.message.trim() : "";
  const website = typeof value.website === "string" ? value.website.trim() : "";

  if (
    website ||
    !name ||
    name.length > 120 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    !Object.hasOwn(PROJECT_LABELS, projectType) ||
    !message ||
    message.length > 8000
  ) {
    return null;
  }

  return { name, email, projectType, message };
}

async function sendContactEmail(submission: ContactSubmission): Promise<void> {
  const tenantId = process.env.MS_TENANT_ID?.trim();
  const clientId = process.env.MS_CLIENT_ID?.trim();
  const clientSecret = process.env.MS_CLIENT_SECRET?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "proddigifilms@gmail.com";

  if (
    !tenantId ||
    !clientId ||
    !clientSecret ||
    !fromEmail ||
    !EMAIL_PATTERN.test(fromEmail) ||
    !EMAIL_PATTERN.test(toEmail)
  ) {
    throw new ContactDeliveryError(503, "Contact email delivery is not configured.");
  }

  const tokenResponse = await fetch(
    `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
    }
  );

  if (!tokenResponse.ok) {
    console.error(`Microsoft Entra token request failed (${tokenResponse.status})`);
    throw new ContactDeliveryError(502, "Contact email delivery failed.");
  }

  const tokenPayload: unknown = await tokenResponse.json();
  const accessToken = isRecord(tokenPayload) ? tokenPayload.access_token : undefined;
  if (typeof accessToken !== "string" || !accessToken) {
    console.error("Microsoft Entra token response did not contain an access token");
    throw new ContactDeliveryError(502, "Contact email delivery failed.");
  }

  const projectLabel = PROJECT_LABELS[submission.projectType];
  const graphResponse = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(fromEmail)}/sendMail`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          subject: "New contact request — Proddigi website",
          body: {
            contentType: "Text",
            content: [
              `Name: ${submission.name}`,
              `Email: ${submission.email}`,
              `Project type: ${projectLabel}`,
              "",
              "Message:",
              submission.message,
            ].join("\n"),
          },
          toRecipients: [{ emailAddress: { address: toEmail } }],
          replyTo: [{ emailAddress: { address: submission.email } }],
        },
        saveToSentItems: false,
      }),
    }
  );

  if (!graphResponse.ok) {
    console.error(`Microsoft Graph sendMail request failed (${graphResponse.status})`);
    throw new ContactDeliveryError(502, "Contact email delivery failed.");
  }
}

export default async function handleContactRequest(req: Request, res: Response) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const submission = parseContactSubmission(req.body);
  if (!submission) {
    return res.status(400).json({ error: "Invalid contact submission" });
  }

  try {
    await sendContactEmail(submission);
    return res.status(200).json({ success: true });
  } catch (error) {
    if (error instanceof ContactDeliveryError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error("Unexpected contact email delivery error", error);
    return res.status(502).json({ error: "Contact email delivery failed." });
  }
}
