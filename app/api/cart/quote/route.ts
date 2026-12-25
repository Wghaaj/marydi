import { guardForm } from "@/app/lib/request-guard";
import prisma from "@/app/lib/prisma";

type Item = {
  id: number;
  quantity: number;
};

export async function POST(request: Request) {
  const blocked = guardForm(request, "quote");
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const items: Item[] = body.items;

    if (!Array.isArray(items) || items.length === 0 || items.length > 99) {
      return Response.json({ error: "Please include between 1 and 99 items." }, { status: 400 });
    }

    const invalidItem = items.some(item => !item || !Number.isInteger(item.id) || item.id < 1 || item.id > 2147483647 || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99);

    if (invalidItem) {
      return Response.json({ error: "Invalid cart." }, { status: 400 });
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
      return Response.json({ error: "One or more products no longer exist." }, { status: 400 });
    }

    const prices: Record<number, number> = {};

    products.forEach(product => {
      prices[product.id] = Number(product.price);
    });

    const subtotal = items.reduce((total, item) => {
      return total + prices[item.id] * item.quantity;
    }, 0);

    return Response.json({
      prices,
      subtotal: Number(subtotal.toFixed(2)),
    });
  } catch {
    return Response.json({ error: "Unable to calculate cart." }, { status: 500 });
  }
}