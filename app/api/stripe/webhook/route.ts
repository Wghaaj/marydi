import Stripe from "stripe";
import prisma from "@/app/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Missing Stripe webhook configuration." }, { status: 400 });
  }

  try {
    const rawBody = await request.text();
    const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status === "paid") {
        const orderId = Number(session.metadata?.orderId);

        if (!orderId) return Response.json({ error: "Missing order ID." }, { status: 400 });

        const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
        const address = session.collected_information?.shipping_details?.address;        
        const deliveryAddress = address ? [address.line1, address.line2, address.city, address.state, address.postal_code, address.country].filter(Boolean).join(", ") : null;
        const deliveryPhone = session.customer_details?.phone || null;


        await prisma.customerorder.update({
          where: { id: orderId },
          data: {
            status: "CONFIRMED",
            paymentstatus: "PAID",
            paidat: new Date(),
            stripepaymentintentid: paymentIntentId || null,
            deliveryaddress: deliveryAddress,
            deliveryphone: deliveryPhone,
          },
        });

        console.log(`Order ${orderId} marked as PAID`);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return Response.json({ error: "Invalid webhook." }, { status: 400 });
  }
}