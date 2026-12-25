import { guardForm } from "@/app/lib/request-guard";
import Stripe from "stripe";
import prisma from "@/app/lib/prisma";
import { auth } from "@/app/lib/auth";
import { calculateEvriShipping } from "@/app/lib/shipping";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

type CartItem = {
  id: number;
  quantity: number;
  colors: string[];
  scent: string;
  comment?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+[1-9]\d{7,14}$/;
const UK_POSTCODE = /^(GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})$/i;

function normalisePostcode(value: string) {
  const clean = value.toUpperCase().replace(/\s+/g, "");
  return clean.length > 3 ? `${clean.slice(0, -3)} ${clean.slice(-3)}` : clean;
}

export async function POST(request: Request) {
  const blocked = guardForm(request, "checkout");
  if (blocked) return blocked;
  let orderId: number | null = null;
  let stripeSessionId: string | null = null;

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return Response.json({ error: "Stripe is not configured." }, { status: 500 });
    }

    const siteUrl = process.env.SITE_URL || "http://localhost:3000";
    const requestOrigin = request.headers.get("origin");

    if (requestOrigin && new URL(requestOrigin).origin !== new URL(siteUrl).origin) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const session = await auth.api.getSession({ headers: request.headers });
    const body = await request.json();

    const items: CartItem[] = body.items;
    const fulfilmentMethod = String(body.fulfilmentMethod || "").toUpperCase();

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    const addressLine1 = String(body.addressLine1 || "").trim();
    const addressLine2 = String(body.addressLine2 || "").trim();
    const city = String(body.city || "").trim();
    const postcode = normalisePostcode(String(body.postcode || "").trim());

    const isGift = Boolean(body.isGift);
    const occasion = String(body.occasion || "").trim();
    const giftRecipientName = String(body.giftRecipientName || "").trim();

    if (!Array.isArray(items) || items.length === 0 || items.length > 99) {
      return Response.json({ error: "Please include between 1 and 99 items." }, { status: 400 });
    }

    if (!["DELIVERY", "PICKUP"].includes(fulfilmentMethod)) {
      return Response.json({ error: "Please choose delivery or self pick-up." }, { status: 400 });
    }

    if (!fullName || fullName.length > 150) {
      return Response.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (!EMAIL.test(email) || email.length > 255) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!PHONE.test(phone)) {
      return Response.json({ error: "Please enter a valid phone number including country code." }, { status: 400 });
    }

    if (fulfilmentMethod === "DELIVERY") {
      if (!addressLine1 || !city || !postcode) {
        return Response.json({ error: "Please complete your delivery address." }, { status: 400 });
      }

      if (!UK_POSTCODE.test(postcode)) {
        return Response.json({ error: "Please enter a valid UK postcode." }, { status: 400 });
      }

      if (addressLine1.length > 150 || addressLine2.length > 150 || city.length > 100) {
        return Response.json({ error: "One or more address fields are too long." }, { status: 400 });
      }
    }

    if (isGift && (!occasion || !giftRecipientName)) {
      return Response.json({ error: "Please enter the occasion and recipient name." }, { status: 400 });
    }

    if (occasion.length > 100 || giftRecipientName.length > 150) {
      return Response.json({ error: "Gift details are too long." }, { status: 400 });
    }

    const invalidItem = items.some(item =>
      !item || !Number.isInteger(item.id) || item.id < 1 || item.id > 2147483647 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99 ||
      !Array.isArray(item.colors) ||
      item.colors.length > 3 ||
      item.colors.some(c => typeof c !== "string" || c.length > 50) ||
      (item.comment != null && (typeof item.comment !== "string" || item.comment.length > 1000)) ||
      typeof item.scent !== "string" || item.scent.length > 50
    );

    if (invalidItem) {
      return Response.json({ error: "Invalid cart." }, { status: 400 });
    }

    const productIds = [...new Set(items.map(item => item.id))];

    const products = await prisma.product.findMany({
      where: { isactive: true, id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      return Response.json({ error: "One or more products are unavailable." }, { status: 400 });
    }

    const productMap = new Map(products.map(product => [product.id, product]));

    const scentNames = [...new Set(items.map(item => item.scent))];
    const colourNames = [...new Set(items.flatMap(item => item.colors))];

    const scents = await prisma.scent.findMany({
      where: { name: { in: scentNames } },
    });

    const colours = await prisma.colour.findMany({
      where: { name: { in: colourNames } },
    });

    const scentMap = new Map(scents.map(scent => [scent.name, scent]));
    const colourMap = new Map(colours.map(colour => [colour.name, colour]));

    for (const item of items) {
      if (!scentMap.has(item.scent)) {
        return Response.json({ error: "One or more selected scents are invalid." }, { status: 400 });
      }

      if (item.colors.some(name => !colourMap.has(name))) {
        return Response.json({ error: "One or more selected colours are invalid." }, { status: 400 });
      }
    }

    const subtotal = items.reduce((total, item) => {
      const product = productMap.get(item.id)!;
      return total + Number(product.price) * item.quantity;
    }, 0);

    let shippingCost = 0;
    let shippingWeightGrams: number | null = null;
    let shippingService: string | null = null;

    if (fulfilmentMethod === "DELIVERY") {
      const missingWeight = items.some(item => productMap.get(item.id)?.weightgrams == null);

      if (missingWeight) {
        return Response.json({
          error: "Delivery is temporarily unavailable for one or more items because shipping weight has not been added yet.",
        }, { status: 400 });
      }

      const productWeightGrams = items.reduce((total, item) => {
        const product = productMap.get(item.id)!;
        return total + Number(product.weightgrams) * item.quantity;
      }, 0);

      const shipping = calculateEvriShipping(productWeightGrams, postcode);

      shippingCost = shipping.shippingCost;
      shippingWeightGrams = shipping.shippingWeightGrams;
      shippingService = shipping.service;
    }

    const total = Number((subtotal + shippingCost).toFixed(2));

    const customerId = session?.user?.id ? Number(session.user.id) : null;

    if (customerId !== null && !Number.isInteger(customerId)) {
      return Response.json({ error: "Invalid customer session." }, { status: 401 });
    }

    const formattedAddress = fulfilmentMethod === "DELIVERY"
      ? [addressLine1, addressLine2, city, postcode, "GB"].filter(Boolean).join(", ")
      : null;

    const order = await prisma.customerorder.create({
      data: {
        customerid: customerId,
        total,
        status: "PENDING",
        paymentstatus: "PENDING",

        fulfilmentmethod: fulfilmentMethod,
        shippingcost: shippingCost,
        shippingweightgrams: shippingWeightGrams,
        shippingservice: shippingService,

        fullname: fullName,
        email,
        phone,

        addressline1: fulfilmentMethod === "DELIVERY" ? addressLine1 : null,
        addressline2: fulfilmentMethod === "DELIVERY" ? addressLine2 || null : null,
        city: fulfilmentMethod === "DELIVERY" ? city : null,
        postcode: fulfilmentMethod === "DELIVERY" ? postcode : null,
        country: fulfilmentMethod === "DELIVERY" ? "GB" : null,

        deliveryaddress: formattedAddress,
        deliveryphone: phone,

        isgift: isGift,
        occasion: isGift ? occasion : null,
        giftrecipientname: isGift ? giftRecipientName : null,

        orderitem: {
          create: items.map(item => {
            const product = productMap.get(item.id)!;
            const scent = scentMap.get(item.scent)!;

            return {
              productid: product.id,
              scentid: scent.id,
              quantity: item.quantity,
              price: Number(product.price),
              customrequest: item.comment?.trim().slice(0, 1000) || null,

              orderitemcolour: {
                create: item.colors.map(name => ({
                  colourid: colourMap.get(name)!.id,
                })),
              },
            };
          }),
        },
      },
    });

    orderId = order.id;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map(item => {
      const product = productMap.get(item.id)!;

      return {
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(Number(product.price) * 100),
          product_data: {
            name: product.name,
          },
        },
      };
    });

    if (shippingCost > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(shippingCost * 100),
          product_data: {
            name: "Evri Standard Delivery",
          },
        },
      });
    }

    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email: email,

      success_url: `${siteUrl}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout?payment=cancelled`,

      expires_at: Math.floor(Date.now() / 1000) + (30 * 60),

      client_reference_id: String(order.id),

      metadata: {
        orderId: String(order.id),
      },

      payment_intent_data: {
        metadata: {
          orderId: String(order.id),
        },
      },
    });

    stripeSessionId = stripeSession.id;

    await prisma.customerorder.update({
      where: { id: order.id },
      data: {
        stripecheckoutsessionid: stripeSession.id,
      },
    });

    return Response.json({
      orderId: order.id,
      url: stripeSession.url,
    });
  } catch (error) {
    console.error("Secure checkout error:");

    if (stripeSessionId) {
      try {
        await stripe.checkout.sessions.expire(stripeSessionId);
      } catch (expireError) {
        console.error("Unable to expire Stripe session:");
      }
    }

    if (orderId) {
      try {
        await prisma.customerorder.update({
          where: { id: orderId },
          data: {
            status: "CANCELLED",
            paymentstatus: "CANCELLED",
          },
        });
      } catch (databaseError) {
        console.error("Unable to cancel failed order:");
      }
    }

    return Response.json({ error: "Unable to start secure payment." }, { status: 500 });
  }
}