import Link from "next/link";
import Stripe from "stripe";
import prisma from "@/app/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;

  if (!session_id) {
    return (
      <div className="max-w-[600px]">
        <h1 className="font-serif text-4xl">Payment not verified</h1>
        <p className="text-black/50 mt-3!">We could not verify a completed payment.</p>
        <Link href="/checkout" className="inline-flex mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">RETURN TO CHECKOUT</Link>
      </div>
    );
  }

  try {
    const stripeSession = await stripe.checkout.sessions.retrieve(session_id);

    if (stripeSession.payment_status !== "paid") {
      return (
        <div className="max-w-[600px]">
          <h1 className="font-serif text-4xl">Payment not confirmed</h1>
          <p className="text-black/50 mt-3!">Your payment has not been confirmed. No order will be processed until Stripe confirms payment.</p>
          <Link href="/checkout" className="inline-flex mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">RETURN TO CHECKOUT</Link>
        </div>
      );
    }

    const orderId = Number(stripeSession.metadata?.orderId);

    if (!Number.isInteger(orderId)) throw new Error("Missing order ID.");

    const order = await prisma.customerorder.findFirst({
      where: {
        id: orderId,
        stripecheckoutsessionid: stripeSession.id,
      },
    });

    if (!order) throw new Error("Order not found.");

    return (
      <div className="max-w-[650px]">
        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ORDER CONFIRMED</p>
        <h1 className="font-serif text-5xl mt-3!">Thank You ♡</h1>

        <p className="text-black/60 mt-5!">Your payment was successful and your order has been received.</p>
        <p className="text-black/60 mt-3!">Your order number is <strong>#{order.id}</strong>.</p>

        <div className="mt-8! rounded-[22px] border border-black/10 p-6">
          <h2 className="font-serif text-2xl">What happens next?</h2>
          <p className="text-sm leading-6 text-black/55 mt-3!">Your order is handmade and will take approximately 3–5 working days to prepare.</p>

          {order.fulfilmentmethod === "PICKUP" ? (
            <p className="text-sm leading-6 text-black/55 mt-3!">We will email you when your order is ready to collect and provide the collection address in that email.</p>
          ) : (
            <p className="text-sm leading-6 text-black/55 mt-3!">Once your order is ready, it will be prepared for Evri delivery to the address provided during checkout.</p>
          )}
        </div>

        <div className="flex flex-wrap gap-4 mt-7!">
          {order.customerid && (
            <Link href="/account/orders" className="inline-flex rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">
              VIEW MY ORDERS
            </Link>
          )}

          <Link href="/products" className="inline-flex rounded-full border border-[#683c51] px-8 py-4 text-sm font-semibold text-[#683c51]">
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Order success verification error:", error);

    return (
      <div className="max-w-[600px]">
        <h1 className="font-serif text-4xl">Unable to verify payment</h1>
        <p className="text-black/50 mt-3!">Please do not place another order if you believe payment was taken. Contact us and we can check it for you.</p>
        <Link href="/contact" className="inline-flex mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">CONTACT US</Link>
      </div>
    );
  }
}