import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await prisma.customerorder.findMany({
    where: {
    customerid: Number(session.user.id),
    paymentstatus: "PAID",
  },
    orderBy: { id: "desc" },
    select: {
      id: true, total: true, status: true,
      orderitem: {
        select: {
          id: true, quantity: true,
          product: { select: { name: true, image1: true } },
          scent: { select: { name: true } },
          orderitemcolour: { select: { colour: { select: { name: true } } } },
        },
      },
    },
  });

  return Response.json(orders, { headers: { "Cache-Control": "private, no-store" } });
}
