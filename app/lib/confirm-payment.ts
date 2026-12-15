import { after } from "next/server";
import { notifyPaidOrder } from "./order-mail";
import type Stripe from "stripe";
import prisma from "@/app/lib/prisma";

// Only pass a signed webhook session or one retrieved directly from Stripe.
export async function confirmPayment(session: Stripe.Checkout.Session) {
  const id = Number(session.metadata?.orderId || session.client_reference_id);
  if (!Number.isSafeInteger(id) || id <= 0 || session.payment_status !== "paid" ||
      session.mode !== "payment" || session.currency !== "gbp" ||
      !session.amount_total || !session.id) {
    throw new Error("Invalid paid checkout session");
  }

  const match = {
    id,
    stripecheckoutsessionid: session.id,
    total: (session.amount_total / 100).toFixed(2),
  };
  const intent = session.payment_intent;
  // The return page and webhook can race. Only the first may change the order.
  const { count } = await prisma.customerorder.updateMany({
    where: { ...match, status: "PENDING", paymentstatus: "PENDING" },
    data: {
      status: "CONFIRMED",
      paymentstatus: "PAID",
      paidat: new Date(),
      stripepaymentintentid: typeof intent === "string" ? intent : intent?.id,
    },
  });

  if (count === 1) {
    after(() => notifyPaidOrder(id).catch(() => {
      console.error("Unable to prepare paid order emails", id);
    }));
  }

  const order = await prisma.customerorder.findFirst({
    where: { ...match, paymentstatus: "PAID" },
    select: { id: true, fulfilmentmethod: true, customerid: true },
  });
  if (!order) throw new Error(`No matching paid order for checkout order ${id}`);
  return order;
}
