import Stripe from "stripe";
import prisma from "@/app/lib/prisma";
import { auth } from "@/app/lib/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

type CartItem = {
  id: number;
  quantity: number;
  colors: string[];
  scent: string;
  comment?: string;
};

export async function POST(request: Request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) return Response.json({ error: "Stripe is not configured." }, { status: 500 });

    const sessionUser = await auth.api.getSession({ headers: request.headers });
    const body = await request.json();
    const items: CartItem[] = body.items;

    if (!Array.isArray(items) || items.length === 0) return Response.json({ error: "Your cart is empty." }, { status: 400 });

    const invalidItem = items.some(item => !Number.isInteger(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99);
    if (invalidItem) return Response.json({ error: "Invalid cart." }, { status: 400 });

    const productIds = [...new Set(items.map(item => item.id))];
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    if (products.length !== productIds.length) return Response.json({ error: "One or more products are unavailable." }, { status: 400 });

    const scentNames = [...new Set(items.map(item => item.scent))];
    const colourNames = [...new Set(items.flatMap(item => item.colors || []))];

    const scents = await prisma.scent.findMany({ where: { name: { in: scentNames } } });
    const colours = await prisma.colour.findMany({ where: { name: { in: colourNames } } });

    const productMap = new Map(products.map(product => [product.id, product]));
    const scentMap = new Map(scents.map(scent => [scent.name, scent]));
    const colourMap = new Map(colours.map(colour => [colour.name, colour]));

    for (const item of items) {
      if (!scentMap.has(item.scent)) return Response.json({ error: `Invalid scent: ${item.scent}` }, { status: 400 });

      const invalidColour = item.colors?.some(name => !colourMap.has(name));
      if (invalidColour) return Response.json({ error: "One or more selected colours are invalid." }, { status: 400 });
    }

    const total = items.reduce((sum, item) => {
      const product = productMap.get(item.id)!;
      return sum + Number(product.price) * item.quantity;
    }, 0);

    const order = await prisma.customerorder.create({
      data: {
        customerid: sessionUser?.user ? Number(sessionUser.user.id) : null,
        total,
        status: "PENDING",
        paymentstatus: "PENDING",

        orderitem: {
          create: items.map(item => {
            const product = productMap.get(item.id)!;
            const scent = scentMap.get(item.scent)!;

            return {
              productid: item.id,
              scentid: scent.id,
              quantity: item.quantity,
              price: Number(product.price),
              customrequest: item.comment?.trim() || null,

              orderitemcolour: {
                create: (item.colors || []).map(name => ({
                  colourid: colourMap.get(name)!.id,
                })),
              },
            };
          }),
        },
      },
    });

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map(item => {
      const product = productMap.get(item.id)!;

      return {
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(Number(product.price) * 100),
          product_data: { name: product.name },
        },
      };
    });

    const siteUrl = process.env.SITE_URL || "http://localhost:3000";

    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${siteUrl}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
      shipping_address_collection: { allowed_countries: ["GB"] },
      phone_number_collection: { enabled: true },
      shipping_options: process.env.STRIPE_SHIPPING_RATE_ID ? [{ shipping_rate: process.env.STRIPE_SHIPPING_RATE_ID }] : undefined,
      metadata: {
        orderId: String(order.id),
      },
    });

    await prisma.customerorder.update({
      where: { id: order.id },
      data: { stripecheckoutsessionid: stripeSession.id },
    });

    return Response.json({ url: stripeSession.url });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to start checkout." }, { status: 500 });
  }
}