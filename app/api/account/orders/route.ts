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
    include: {
      orderitem: {
        include: {
          product: true,
          scent: true,
          orderitemcolour: { include: { colour: true } },
        },
      },
    },
  });

  return Response.json(orders);
}