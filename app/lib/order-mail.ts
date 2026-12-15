import prisma from "@/app/lib/prisma";
import { sendMail } from "./mail";

export async function notifyPaidOrder(id: number) {
  const order = await prisma.customerorder.findFirstOrThrow({
    where: { id, paymentstatus: "PAID" },
    include: { orderitem: { include: {
      product: { select: { name: true } },
      scent: { select: { name: true } },
      orderitemcolour: { include: { colour: true } },
    } } },
  });
  const pickup = order.fulfilmentmethod === "PICKUP";
  const items = order.orderitem.map(item => [
    `${item.quantity} × ${item.product.name} — £${(Number(item.price) * item.quantity).toFixed(2)}`,
    `Scent: ${item.scent.name}`,
    item.orderitemcolour.length ? `Colours: ${item.orderitemcolour.map(c => c.colour.name).join(", ")}` : "",
    item.customrequest && `Request: ${item.customrequest}`,
  ].filter(Boolean).join("\n")).join("\n\n");
  const summary = [
    items,
    order.isgift && `Gift for ${order.giftrecipientname} (${order.occasion})`,
    pickup ? "Collection in East Kilbride" : `Delivery: £${Number(order.shippingcost).toFixed(2)}`,
    `Total paid: £${Number(order.total).toFixed(2)}`,
  ].filter(Boolean).join("\n\n");

  const deliveries = await Promise.allSettled([
    sendMail({
      kind: "receipt",
      recipient: { email: order.email ?? "" },
      subject: `Your MaRyDi order #${id} is confirmed`,
      body: [
        `Hi ${order.fullname || "there"},`,
        "Thank you for supporting my small business! I've received your payment.",
        summary,
        "Please allow 3–5 working days for me to prepare your handmade candles.",
        pickup ? "I'll email you the collection address when your order is ready." : "I'll email you when your order is on its way with Evri.",
        "With love,\nMaRyDi Candles ♡",
      ].join("\n\n"),
    }),
    sendMail({
      kind: "sale",
      recipient: "shop",
      subject: `New paid order #${id}`,
      body: [order.fullname, order.email, order.phone, order.deliveryaddress, order.shippingservice, "", summary].join("\n"),
    }),
  ]);
  deliveries.forEach((result, index) => {
    if (result.status === "rejected") console.error("Paid order email failed", id, index === 0 ? "customer" : "shop");
  });
}
