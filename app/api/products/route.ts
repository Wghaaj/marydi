import prisma from "@/app/lib/prisma";

export async function GET() {
  const products = await prisma.product.findMany({ where: { isactive: true } });

  return Response.json(products);
}