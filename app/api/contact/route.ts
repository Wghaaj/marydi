import nodemailer from "nodemailer";

export async function POST(request: Request) {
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

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const phonePattern = /^\+[1-9]\d{7,14}$/;
    if (!phonePattern.test(phone)) {
      return Response.json({ error: "Please enter a valid phone number including country code." }, { status: 400 });
    }

    if (name.length > 100 || email.length > 254 || phone.length > 16 || message.length > 3000) {
      return Response.json({ error: "One or more fields are too long." }, { status: 400 });
    }

    const contactEmail = process.env.CONTACT_EMAIL;
    const appPassword = process.env.CONTACT_EMAIL_APP_PASSWORD;

    if (!contactEmail || !appPassword) {
      return Response.json({ error: "Email service is not configured." }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: contactEmail,
        pass: appPassword,
      },
    });

    await transporter.sendMail({
      from: `"MaRyDi Website" <${contactEmail}>`,
      to: contactEmail,
      replyTo: email,
      subject: `New contact message from ${name}`,
      text: [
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
  } catch (error) {
    console.error("Contact email error:", error);
    return Response.json({ error: "Unable to send your message." }, { status: 500 });
  }
}