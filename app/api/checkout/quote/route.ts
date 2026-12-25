import { guardForm } from "@/app/lib/request-guard";
import prisma from "@/app/lib/prisma";
import { calculateEvriShipping } from "@/app/lib/shipping";

type Item = {
  id: number;
  quantity: number;
};

const UK_POSTCODE = /^(GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})$/i;

export async function POST(request: Request) {
  const blocked = guardForm(request, "quote");
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const items: Item[] = body.items;
    const fulfilmentMethod = String(body.fulfilmentMethod || "").toUpperCase();
    const postcode = String(body.postcode || "").trim().toUpperCase();

    if (!Array.isArray(items) || items.length === 0 || items.length > 99) {
      return Response.json({ error: "Please include between 1 and 99 items." }, { status: 400 });
    }

    if (!["DELIVERY", "PICKUP"].includes(fulfilmentMethod)) {
      return Response.json({ error: "Invalid fulfilment method." }, { status: 400 });
    }

    const invalidItem = items.some(item => !item || !Number.isInteger(item.id) || item.id < 1 || item.id > 2147483647 || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99);
    if (invalidItem) return Response.json({ error: "Invalid cart." }, { status: 400 });

    if (fulfilmentMethod === "DELIVERY" && !UK_POSTCODE.test(postcode)) {
      return Response.json({ error: "Enter a valid UK postcode." }, { status: 400 });
    }

    const ids = [...new Set(items.map(item => item.id))];
    const products = await prisma.product.findMany({ where: { isactive: true, id: { in: ids } } });

    if (products.length !== ids.length) {
      return Response.json({ error: "One or more products are unavailable." }, { status: 400 });
    }

    const productMap = new Map(products.map(product => [product.id, product]));

    const quotedItems = items.map(item => {
      const product = productMap.get(item.id)!;
      const unitPrice = Number(product.price);

      return {
        id: product.id,
        name: product.name,
        image: product.image1,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Number((unitPrice * item.quantity).toFixed(2)),
      };
    });

    const subtotal = quotedItems.reduce((total, item) => total + item.lineTotal, 0);

    if (fulfilmentMethod === "PICKUP") {
      return Response.json({
        items: quotedItems,
        subtotal: Number(subtotal.toFixed(2)),
        shipping: 0,
        total: Number(subtotal.toFixed(2)),
        shippingDetails: null,
      });
    }

    const missingWeight = items.some(item => productMap.get(item.id)?.weightgrams == null);

    if (missingWeight) {
      return Response.json({
        error: "Delivery is temporarily unavailable for one or more items because shipping weight has not been added yet.",
        deliveryUnavailable: true,
      }, { status: 400 });
    }

    const productWeightGrams = items.reduce((total, item) => {
      const product = productMap.get(item.id)!;
      return total + Number(product.weightgrams) * item.quantity;
    }, 0);

    const shippingDetails = calculateEvriShipping(productWeightGrams, postcode);
    const total = subtotal + shippingDetails.shippingCost;

    return Response.json({
      items: quotedItems,
      subtotal: Number(subtotal.toFixed(2)),
      shipping: shippingDetails.shippingCost,
      total: Number(total.toFixed(2)),
      shippingDetails,
    });
  } catch (error) {
    console.error("Checkout quote error:");
    return Response.json({ error: "Unable to calculate checkout." }, { status: 500 });
  }
}