import Stripe from "stripe";
import prisma from "@/app/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

function getOrderId(session: Stripe.Checkout.Session) {
  const value = session.metadata?.orderId || session.client_reference_id;
  const orderId = Number(value);

  return Number.isInteger(orderId) ? orderId : null;
}

function getPaymentIntentId(session: Stripe.Checkout.Session) {
  if (typeof session.payment_intent === "string") return session.payment_intent;
  return session.payment_intent?.id || null;
}

async function markOrderPaid(session: Stripe.Checkout.Session) {
  const orderId = getOrderId(session);

  if (!orderId) {
    console.error("Stripe session is missing a valid order ID:", session.id);
    return;
  }

  await prisma.customerorder.updateMany({
    where: { id: orderId },
    data: {
      status: "CONFIRMED",
      paymentstatus: "PAID",
      paidat: new Date(),
      stripepaymentintentid: getPaymentIntentId(session),
    },
  });

  console.log(`Order ${orderId} marked as PAID`);
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Missing webhook configuration." }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error("Stripe webhook verification failed:", error);
    return Response.json({ error: "Invalid webhook." }, { status: 400 });
  }

  try {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = getOrderId(session);

    if (event.type === "checkout.session.completed" && session.payment_status === "paid") {
      await markOrderPaid(session);
    }

    if (event.type === "checkout.session.async_payment_succeeded") {
      await markOrderPaid(session);
    }

    if (event.type === "checkout.session.expired" && orderId) {
      await prisma.customerorder.updateMany({
        where: { id: orderId, paymentstatus: "PENDING" },
        data: { status: "CANCELLED", paymentstatus: "CANCELLED" },
      });

      console.log(`Order ${orderId} cancelled because Stripe session expired`);
    }

    if (event.type === "checkout.session.async_payment_failed" && orderId) {
      await prisma.customerorder.updateMany({
        where: { id: orderId, paymentstatus: "PENDING" },
        data: { status: "CANCELLED", paymentstatus: "FAILED" },
      });

      console.log(`Order ${orderId} payment failed`);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);
    return Response.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}