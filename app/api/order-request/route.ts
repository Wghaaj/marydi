import prisma from "@/app/lib/prisma";

type RequestItem = {
  id: number;
  quantity: number;
  colors: string[];
  scent: string;
  comment?: string;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const items: RequestItem[] = body.items;

    if (!firstName || !lastName || !email || !phone) {
      return Response.json({ error: "Please complete all fields." }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return Response.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const ids = [...new Set(items.map(item => item.id))];

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    if (products.length !== ids.length) {
      return Response.json({ error: "One or more products are unavailable." }, { status: 400 });
    }

    const productMap = new Map(products.map(product => [product.id, product]));

    let subtotal = 0;

    const orderLines = items.map(item => {
      const product = productMap.get(item.id);

      if (!product) {
        throw new Error("Product not found.");
      }

      const price = Number(product.price);
      const lineTotal = price * item.quantity;

      subtotal += lineTotal;

      return [
        product.name,
        `Quantity: ${item.quantity}`,
        `Price: £${price.toFixed(2)} each`,
        `Total: £${lineTotal.toFixed(2)}`,
        `Colours: ${item.colors?.join(", ") || "None"}`,
        `Scent: ${item.scent || "None"}`,
        `Comment: ${item.comment || "None"}`,
      ].join("\n");
    });

    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      return Response.json({ error: "EmailJS is not configured." }, { status: 500 });
    }

    console.log({
    first_name: firstName,
    surname: lastName,
    tel: phone,
    email,
    order_summary: orderLines.join("\n\n--------------------\n\n"),
    });

    const emailResponse = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: process.env.EMAILJS_PRIVATE_KEY || undefined,
        template_params: {
            first_name: firstName,
            surname: lastName,
            tel: phone,
            email,
            order_summary: orderLines.join("\n\n--------------------\n\n"),
            total: `£${subtotal.toFixed(2)}`,
        },
      }),
    });

    if (!emailResponse.ok) {
      console.error(await emailResponse.text());
      return Response.json({ error: "Unable to send order request." }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to send order request." }, { status: 500 });
  }
}