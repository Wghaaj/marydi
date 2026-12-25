import { canManageShop } from "@/app/lib/admin-access";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";
import EditProductClient from "@/app/admin/products/[id]/EditProductClient";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");
  if (session.user.role === "admin" && !canManageShop(session.user)) redirect("/account/security");
  if (session.user.role !== "admin") redirect("/account");

  const { id } = await params;
  const productId = Number(id);
  

  if (!Number.isInteger(productId)) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });


  if (!product) {
    notFound();
  }

  return (
    <EditProductClient
      product={{
        id: product.id,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        image1: product.image1,
        image2: product.image2,
        image3: product.image3,
        image4: product.image4,
        waxtype: product.waxtype,
        width: product.width,
        height: product.height,
        weightgrams: product.weightgrams,
        isactive: product.isactive,
      }}
    />
  );
}