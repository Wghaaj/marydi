import { guardForm } from "@/app/lib/request-guard";
import { sendMail, singleAddress } from "@/app/lib/mail";
import prisma from "@/app/lib/prisma";

type RequestItem = {
  id: number;
  quantity: number;
  colors: string[];
  scent: string;
  comment?: string;
};

export async function POST(request: Request) {
  const blocked = guardForm(request, "request");
  if (blocked) return blocked;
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

    if (!singleAddress(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 99) {
      return Response.json({ error: "Please include between 1 and 99 items." }, { status: 400 });
    }

    if (firstName.length > 100 || lastName.length > 100 || !/^\+[1-9]\d{7,14}$/.test(phone) ||
        items.some(item => !item || !Number.isInteger(item.id) || item.id < 1 || item.id > 2147483647 ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 ||
          (item.colors != null && (!Array.isArray(item.colors) || item.colors.length > 3 ||
            item.colors.some(c => typeof c !== "string" || c.length > 50))) ||
          (item.scent != null && (typeof item.scent !== "string" || item.scent.length > 50)) ||
          (item.comment != null && (typeof item.comment !== "string" || item.comment.length > 1000)))) {
      return Response.json({ error: "Please check the order details." }, { status: 400 });
    }

    const ids = [...new Set(items.map(item => item.id))];

    const products = await prisma.product.findMany({
      where: {
        isactive: true,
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

    await sendMail({
      kind: "request",
      recipient: "shop",
      replyTo: email,
      subject: "New order request — awaiting payment",
      body: [
        `${firstName} ${lastName}\n${phone}\n${email}`,
        ...orderLines,
        `Subtotal: £${subtotal.toFixed(2)}`,
        "Please confirm availability and send payment details to the customer.",
      ].join("\n\n"),
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Unable to send order request." }, { status: 500 });
  }
}