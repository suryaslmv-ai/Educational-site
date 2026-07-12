import { createFileRoute } from "@tanstack/react-router";

interface LoginPayload {
  name: string;
  email: string;
  class: string;
  phone: string;
  ts: string;
}

const ADMIN_WHATSAPP = "+919894294217";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";

async function sendWhatsApp(msg: string): Promise<{ ok: boolean; detail?: string }> {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const twilioKey = process.env.TWILIO_API_KEY;
  const fromNumber = process.env.TWILIO_WHATSAPP_FROM; // e.g. whatsapp:+14155238886 (Twilio sandbox) or whatsapp:+1234...

  if (!lovableKey || !twilioKey) {
    return { ok: false, detail: "Twilio connector not linked yet — login recorded locally." };
  }
  if (!fromNumber) {
    return {
      ok: false,
      detail:
        "TWILIO_WHATSAPP_FROM secret not set. Add your Twilio WhatsApp sender (e.g. whatsapp:+14155238886) in project secrets.",
    };
  }

  const body = new URLSearchParams({
    To: `whatsapp:${ADMIN_WHATSAPP}`,
    From: fromNumber.startsWith("whatsapp:") ? fromNumber : `whatsapp:${fromNumber}`,
    Body: msg,
  });

  const resp = await fetch(`${GATEWAY_URL}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": twilioKey,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const text = await resp.text();
  if (!resp.ok) {
    return { ok: false, detail: `Twilio ${resp.status}: ${text.slice(0, 300)}` };
  }
  return { ok: true };
}

export const Route = createFileRoute("/api/login-notify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let data: LoginPayload;
        try {
          data = (await request.json()) as LoginPayload;
        } catch {
          return new Response("Bad JSON", { status: 400 });
        }
        const name = String(data.name || "").slice(0, 100);
        const email = String(data.email || "").slice(0, 200);
        const cls = String(data.class || "").slice(0, 10);
        const phone = String(data.phone || "").slice(0, 20);
        const ts = String(data.ts || new Date().toISOString()).slice(0, 40);

        const msg =
          `🔔 *New Drona TC login*\n` +
          `Name: ${name}\n` +
          `Class: ${cls === "10" ? "Xth State Board" : cls === "12" ? "XIIth State Board" : cls}\n` +
          `Email: ${email}\n` +
          `Phone: ${phone}\n` +
          `Time: ${ts}`;

        console.log("[drona-login]", { name, email, cls, phone, ts });

        const result = await sendWhatsApp(msg);
        if (!result.ok) {
          console.warn("[drona-login] WhatsApp not sent:", result.detail);
        }
        return Response.json({ ok: true, notified: result.ok });
      },
    },
  },
});
