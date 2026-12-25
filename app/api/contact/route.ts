import { guardForm } from "@/app/lib/request-guard";
import { sendMail, singleAddress } from "@/app/lib/mail";


export async function POST(request: Request) {
  const blocked = guardForm(request, "contact");
  if (blocked) return blocked;
  try {
    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const message = String(body.message || "").trim();
    const website = String(body.website || "").trim();

    if (website) return Response.json({ success: true });

    if (!name || !email || !phone || !message) {
      return Response.json({ error: "Please complete all fields." }, { status: 400 });
    }

    if (!singleAddress(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const phonePattern = /^\+[1-9]\d{7,14}$/;
    if (!phonePattern.test(phone)) {
      return Response.json({ error: "Please enter a valid phone number including country code." }, { status: 400 });
    }

    if (name.length > 100 || email.length > 254 || phone.length > 16 || message.length > 3000) {
      return Response.json({ error: "One or more fields are too long." }, { status: 400 });
    }

    await sendMail({
      kind: "contact",
      recipient: "shop",
      replyTo: email,
      subject: "New contact message",
      body: [
        "New Contact Form Message",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Unable to send your message." }, { status: 500 });
  }
}