import nodemailer from "nodemailer";

type Message = {
  kind: "reset" | "verification" | "contact" | "request" | "receipt" | "sale";
  recipient: "shop" | { email: string };
  replyTo?: string;
  subject: string;
  body: string;
  action?: { label: string; url: string };
};

export function singleAddress(value: string) {
  return value.length <= 254 && /^[^\s@,;<>:"()\\]+@[^\s@,;<>:"()\\]+\.[^\s@,;<>:"()\\]+$/.test(value);
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export async function sendMail({ kind, recipient, replyTo, subject, body, action }: Message) {
  const user = process.env.CONTACT_EMAIL;
  const pass = process.env.CONTACT_EMAIL_APP_PASSWORD;
  try {
    if (!user || !pass || !singleAddress(user)) throw new Error("Missing Gmail configuration");
    const address = recipient === "shop" ? user : recipient.email;
    if (!singleAddress(address) || (replyTo && !singleAddress(replyTo))) {
      throw new Error("Invalid email address");
    }
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
    const button = action ? `<p style="margin:28px 0"><a style="display:inline-block;background:#683c51;color:white;padding:14px 24px;border-radius:24px;text-decoration:none" href="${escapeHtml(action.url)}">${escapeHtml(action.label)}</a></p>
      <p>If you didn't request this email, you can safely ignore it.</p>` : "";
    await transport.sendMail({
      from: { name: "MaRyDi Candles", address: user },
      to: { name: "", address },
      replyTo: replyTo ? { name: "", address: replyTo } : undefined,
      subject,
      text: [body, action && `${action.label}: ${action.url}\n\nIf you didn't request this email, you can safely ignore it.`, "MaRyDi Candles"].filter(Boolean).join("\n\n"),
      html: `<div style="background:#fbf7f1;padding:24px;font:16px/1.6 Arial,sans-serif;color:#442b39">
        <div style="max-width:560px;margin:auto;background:white;padding:28px;border-top:4px solid #683c51">
          <div style="font:26px Georgia,serif;color:#683c51">MaRyDi Candles</div>
          <h2 style="font:22px Georgia,serif">${escapeHtml(subject)}</h2>
          <div>${escapeHtml(body).replaceAll("\n", "<br>")}</div>${button}
          <p style="color:#683c51;font-family:Georgia,serif">Handmade in East Kilbride, Scotland ♡</p>
        </div></div>`,
    });
  } catch (error) {
    // SMTP diagnostics can contain addresses and reset links. Log only the error category.
    const code = (error as { code?: string })?.code;
    console.error("MaRyDi mail failed", kind, code && /^E[A-Z]+$/.test(code) ? code : "Check configuration and recipient");
    throw new Error("Email delivery failed");
  }
}
