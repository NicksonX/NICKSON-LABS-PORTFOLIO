import "server-only";

/**
 * Sends the "Caleb replied" email through Resend's HTTP API.
 * Needs RESEND_API_KEY and CHAT_EMAIL_FROM (an address on a domain verified in
 * Resend, e.g. "Caleb at NICKSON LABS <chat@yourdomain.com>"). Without them it
 * does nothing and returns false, so replies still work.
 */
export function chatEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.CHAT_EMAIL_FROM);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export async function sendReplyEmail(opts: { to: string; name: string; from: string; reply: string; link: string }): Promise<boolean> {
  if (!chatEmailConfigured()) return false;
  const preview = opts.reply.length > 600 ? `${opts.reply.slice(0, 600)}…` : opts.reply;
  const html = `<!doctype html><html><body style="margin:0;background:#0a0a0a;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#f2f2f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#141414;border:1px solid #2a2a2a;border-radius:20px;padding:32px">
<tr><td style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8a8a8a">NICKSON LABS</td></tr>
<tr><td style="padding-top:16px;font-size:22px;font-weight:600;color:#f2f2f2">Hi ${esc(opts.name)}, ${esc(opts.from)} replied</td></tr>
<tr><td style="padding-top:20px"><div style="background:#1f1f1f;border:1px solid #2e2e2e;border-radius:16px;padding:16px 18px;font-size:15px;line-height:1.5;color:#e6e6e6;white-space:pre-wrap">${esc(preview)}</div></td></tr>
<tr><td style="padding-top:24px"><a href="${esc(opts.link)}" style="display:inline-block;background:#e6e6e6;color:#0a0a0a;text-decoration:none;font-weight:600;font-size:15px;padding:14px 22px;border-radius:999px">Open the chat</a></td></tr>
<tr><td style="padding-top:20px;font-size:12px;line-height:1.5;color:#8a8a8a">The button opens your chat on any device. You got this because you started a chat on the NICKSON LABS site.</td></tr>
</table></td></tr></table></body></html>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CHAT_EMAIL_FROM,
        to: [opts.to],
        subject: `${opts.from} replied to your message`,
        html,
        text: `Hi ${opts.name},\n\n${opts.from} replied:\n\n${preview}\n\nOpen the chat: ${opts.link}\n`,
      }),
    });
    if (!res.ok) console.error("[chat email] Resend returned", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (error) {
    console.error("[chat email] failed", error);
    return false;
  }
}
