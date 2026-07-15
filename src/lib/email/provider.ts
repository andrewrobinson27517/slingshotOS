/**
 * Email provider abstraction.
 *
 * Production uses Resend (set RESEND_API_KEY + EMAIL_FROM). With no key we fall
 * back to a console provider that logs the rendered email — so the full
 * notification pipeline (recipient selection, templating, logging) runs and is
 * demonstrable without external services. SendGrid can be dropped in by adding
 * another adapter here.
 */

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailResult {
  ok: boolean;
  provider: string;
  detail?: string;
}

export interface EmailProvider {
  readonly name: string;
  send(message: EmailMessage): Promise<EmailResult>;
}

class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  async send(message: EmailMessage): Promise<EmailResult> {
    // Visible in server logs so the flow is observable in demo mode.
    console.info(
      `[email:console] → ${message.to} :: ${message.subject}`,
    );
    return { ok: true, provider: this.name, detail: "logged (no provider configured)" };
  }
}

class ResendEmailProvider implements EmailProvider {
  readonly name = "resend";
  constructor(
    private apiKey: string,
    private from: string,
  ) {}

  async send(message: EmailMessage): Promise<EmailResult> {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: this.from,
          to: message.to,
          subject: message.subject,
          html: message.html,
          text: message.text,
        }),
      });
      if (!res.ok) {
        const detail = await res.text();
        return { ok: false, provider: this.name, detail: detail.slice(0, 300) };
      }
      return { ok: true, provider: this.name };
    } catch (err) {
      return {
        ok: false,
        provider: this.name,
        detail: err instanceof Error ? err.message : "send failed",
      };
    }
  }
}

let provider: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (!provider) {
    const key = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM ?? "Slingshot OS <notifications@slingshot.dev>";
    provider = key ? new ResendEmailProvider(key, from) : new ConsoleEmailProvider();
  }
  return provider;
}
