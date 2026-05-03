/**
 * send-confirmation.mjs
 * Netlify Function — sends a branded confirmation email to a lead after
 * ARIA completes the booking conversation.
 *
 * Required env vars:
 *   RESEND_API_KEY        — Resend API key (https://resend.com)
 *   CONFIRMATION_FROM     — sender address, e.g. aria@nexusluma.com
 *   CONFIRMATION_FROM_NAME— sender name, defaults to "Aria by Nexus Luma"
 *   LEAD_SYNC_SECRET      — optional shared secret for request auth
 *
 * The function is idempotent — duplicate calls for the same session are
 * safe; the email will simply be sent once per invocation.
 */

function json(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function buildEmailHTML({ name, businessName, availability, strategyCallUrl }) {
  const displayName = name ? name.split(" ")[0] : "there";
  const biz = businessName ? ` at ${businessName}` : "";
  const availNote = availability
    ? `<p style="margin:0 0 12px;color:#94a3b8;font-size:15px;line-height:1.6;">You mentioned you're available: <strong style="color:#e2e8f0;">${availability}</strong>. We'll reach out to confirm a time that works.</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Your Aria Strategy Call — Nexus Luma</title>
</head>
<body style="margin:0;padding:0;background:#020617;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#020617;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">

          <!-- HEADER -->
          <tr>
            <td style="padding-bottom:28px;text-align:center;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
                <tr>
                  <td style="background:linear-gradient(135deg,#38bdf8,#0ea5e9);border-radius:10px;width:36px;height:36px;text-align:center;vertical-align:middle;">
                    <span style="color:#fff;font-size:18px;font-weight:700;line-height:36px;">&#9883;</span>
                  </td>
                  <td style="padding-left:10px;font-size:17px;font-weight:600;color:#f8fafc;letter-spacing:-0.01em;vertical-align:middle;">
                    Nexus Luma
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CARD -->
          <tr>
            <td style="background:rgba(255,255,255,0.045);border:1px solid rgba(255,255,255,0.10);border-radius:20px;overflow:hidden;">

              <!-- TOP GLOW BAR -->
              <tr>
                <td height="3" style="background:linear-gradient(90deg,transparent,#38bdf8,transparent);"></td>
              </tr>

              <!-- BODY -->
              <tr>
                <td style="padding:40px 40px 36px;">

                  <!-- Greeting -->
                  <p style="margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#38bdf8;">Booking Confirmed</p>
                  <h1 style="margin:0 0 20px;font-size:26px;font-weight:700;letter-spacing:-0.03em;line-height:1.18;color:#f8fafc;">Hey ${displayName}, you're on the list${biz}.</h1>

                  <p style="margin:0 0 24px;color:#94a3b8;font-size:15px;line-height:1.65;">
                    ARIA just walked you through the fit check. You've taken the first step toward a smarter booking system for your business — and we're ready to build it with you.
                  </p>

                  ${availNote}

                  <!-- What happens next card -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(56,189,248,0.07);border:1px solid rgba(56,189,248,0.18);border-radius:14px;margin-bottom:28px;">
                    <tr>
                      <td style="padding:24px 26px;">
                        <p style="margin:0 0 16px;font-size:14px;font-weight:700;color:#f8fafc;letter-spacing:-0.01em;">What happens next</p>
                        <table cellpadding="0" cellspacing="0" width="100%">
                          <tr>
                            <td style="padding-bottom:12px;vertical-align:top;">
                              <table cellpadding="0" cellspacing="0">
                                <tr>
                                  <td style="width:22px;height:22px;background:#0ea5e9;border-radius:50%;text-align:center;vertical-align:middle;font-size:11px;font-weight:700;color:#fff;flex-shrink:0;">1</td>
                                  <td style="padding-left:12px;font-size:14px;color:#cbd5e1;line-height:1.5;">
                                    <strong style="color:#e2e8f0;">Reserve your $197 Strategy Call</strong> — your personalized Aria session to map your brand, booking flow, and lead system.
                                  </td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:12px;vertical-align:top;">
                              <table cellpadding="0" cellspacing="0">
                                <tr>
                                  <td style="width:22px;height:22px;background:#0ea5e9;border-radius:50%;text-align:center;vertical-align:middle;font-size:11px;font-weight:700;color:#fff;">2</td>
                                  <td style="padding-left:12px;font-size:14px;color:#cbd5e1;line-height:1.5;">
                                    <strong style="color:#e2e8f0;">We review your business together</strong> — identify where leads slip away and exactly what Aria should do for your funnel.
                                  </td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                          <tr>
                            <td style="vertical-align:top;">
                              <table cellpadding="0" cellspacing="0">
                                <tr>
                                  <td style="width:22px;height:22px;background:#0ea5e9;border-radius:50%;text-align:center;vertical-align:middle;font-size:11px;font-weight:700;color:#fff;">3</td>
                                  <td style="padding-left:12px;font-size:14px;color:#cbd5e1;line-height:1.5;">
                                    <strong style="color:#e2e8f0;">Walk away with a clear plan</strong> — your $197 is credited toward the full build if you move forward. No pressure.
                                  </td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  <!-- CTA Button -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                    <tr>
                      <td align="center">
                        <a href="${strategyCallUrl}" style="display:inline-block;background:linear-gradient(135deg,#0ea5e9,#38bdf8);color:#020617;font-size:15px;font-weight:700;letter-spacing:0.02em;text-decoration:none;padding:14px 36px;border-radius:999px;box-shadow:0 8px 24px rgba(14,165,233,0.35);">
                          Reserve My Strategy Call — $197 →
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Trust line -->
                  <p style="margin:0;font-size:13px;color:#64748b;text-align:center;line-height:1.55;">
                    Secure checkout · $197 credited if you move forward · No blind commitment
                  </p>

                </td>
              </tr>

              <!-- FOOTER -->
              <tr>
                <td style="border-top:1px solid rgba(255,255,255,0.08);padding:20px 40px;text-align:center;">
                  <p style="margin:0;font-size:12px;color:#475569;line-height:1.5;">
                    You're receiving this because you completed the Aria fit check with Nexus Luma.<br>
                    Questions? Reply to this email or reach us at <a href="mailto:info@nexusluma.com" style="color:#38bdf8;text-decoration:none;">info@nexusluma.com</a>
                  </p>
                </td>
              </tr>

            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildEmailText({ name, businessName, availability, strategyCallUrl }) {
  const displayName = name ? name.split(" ")[0] : "there";
  const biz = businessName ? ` at ${businessName}` : "";
  const availNote = availability ? `\nYou mentioned you're available: ${availability}.\n` : "";

  return `Hey ${displayName}, you're on the list${biz}.

ARIA just walked you through the fit check. You've taken the first step toward a smarter booking system for your business — and we're ready to build it with you.
${availNote}
WHAT HAPPENS NEXT
─────────────────
1. Reserve your $197 Strategy Call — your personalized Aria session to map your brand, booking flow, and lead system.

2. We review your business together — identify where leads slip away and exactly what Aria should do for your funnel.

3. Walk away with a clear plan — your $197 is credited toward the full build if you move forward. No pressure.

→ Reserve My Strategy Call: ${strategyCallUrl}

Secure checkout · $197 credited if you move forward · No blind commitment

─────────────────────────────────────────
Questions? Reply to this email or reach us at info@nexusluma.com

You're receiving this because you completed the Aria fit check with Nexus Luma.
`;
}

export default async (request) => {
  /* Allow preflight CORS */
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, x-lead-sync-secret",
      },
    });
  }

  if (request.method !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  /* Optional shared-secret auth (same secret as lead-sync) */
  const secret = process.env.LEAD_SYNC_SECRET;
  const incoming = request.headers.get("x-lead-sync-secret") || "";
  if (secret && incoming !== secret) {
    return json(401, { error: "Unauthorized." });
  }

  /* Parse body */
  let payload = {};
  try {
    const contentType = request.headers.get("content-type") || "";
    const text = await request.text();
    if (text) payload = JSON.parse(text);
  } catch {
    return json(400, { error: "Invalid JSON body." });
  }

  const { email, name, businessName, availability } = payload;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: "A valid email address is required." });
  }

  /* Check Resend key */
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.warn("send-confirmation: RESEND_API_KEY not set — email skipped.");
    return json(200, { ok: true, skipped: true, reason: "no-api-key" });
  }

  const fromName = process.env.CONFIRMATION_FROM_NAME || "Aria by Nexus Luma";
  const fromAddress = process.env.CONFIRMATION_FROM || "aria@nexusluma.com";
  const strategyCallUrl =
    process.env.STRATEGY_CALL_URL ||
    "https://buy.stripe.com/7sY3cu7lk2uJ8fKda5bQY12";

  const htmlBody = buildEmailHTML({ name, businessName, availability, strategyCallUrl });
  const textBody = buildEmailText({ name, businessName, availability, strategyCallUrl });

  const displayName = name ? name.split(" ")[0] : null;
  const subject = displayName
    ? `${displayName}, your Aria strategy call is one step away`
    : "Your Aria strategy call is one step away";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: `${fromName} <${fromAddress}>`,
        to: [email],
        subject,
        html: htmlBody,
        text: textBody,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Resend error:", res.status, err);
      return json(502, { error: "Email provider error.", detail: err });
    }

    const result = await res.json();
    return json(200, { ok: true, id: result.id });
  } catch (err) {
    console.error("send-confirmation network error:", err);
    return json(500, { error: err.message || "Email send failed." });
  }
};

export const config = { path: "/api/send-confirmation" };
