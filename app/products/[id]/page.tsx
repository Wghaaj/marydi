import prisma from "@/app/lib/prisma";
import ProductClient from "./productClient";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailedProduct({ params }: PageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647) return <p>Product not found</p>;

  const [product, colourOptions, scentOptions, relatedProducts] =
    await Promise.all([
      prisma.product.findFirst({
        where: {
          id: productId,
          isactive: true,
        },
      }),

      prisma.colour.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.scent.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.product.findMany({
        where: {
          id: {
            not: productId,
          },
          isactive: true,
        },
        orderBy: {
          id: "asc",
        },
        select: { id: true, name: true, price: true, image1: true },
        take: 4,
      }),
    ]);

  if (!product) {
    return <p>Product not found</p>;
  }

  const safeProduct = {
    ...product,
    price: Number(product.price),
  };

  const safeRelatedProducts = relatedProducts.map((product) => ({
    ...product,
    price: Number(product.price),
  }));

  return (
    <ProductClient
      product={safeProduct}
      colourOptions={colourOptions}
      scentOptions={scentOptions}
      relatedProducts={safeRelatedProducts}
    />
  );
}