import { canManageShop } from "@/app/lib/admin-access";
import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";


export default async function AdminProductsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "admin" && !canManageShop(session.user)) redirect("/account/security");
  if (session.user.role !== "admin") {
    redirect("/account");
  }

  const products = await prisma.product.findMany({
    orderBy: {
      id: "desc",
    },
  });

  return (
    <div className="max-w-[1100px] m-0! text-[#302823] mx-12!">
      <div className="flex items-center justify-between gap-4 m-0!">
        <div className="m-0!">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">
            ADMIN
          </p>

          <h1 className="font-serif text-4xl mt-3!">Products</h1>
        </div>

        <Link href="/admin/products/new"
          className="rounded-full bg-[#683c51] px-6 py-3 text-sm font-semibold text-white">
          ADD PRODUCT
        </Link>
      </div>

      <div className="mt-8! space-y-4">
        {products.length === 0 && (
          <p className="text-black/50">No products yet.</p>
        )}

        {products.map(product => (
            <Link
                key={product.id}
                href={`/admin/products/${product.id}`}
                className="flex items-center gap-5! mt-5! rounded-[20px] border border-black/10 p-4 hover:border-[#914c68] transition"
            >
                <div className="relative h-[100px] w-[100px] shrink-0 overflow-hidden rounded-[14px] bg-[#F0EFEC]">
                <Image
                    src={product.image1}
                    alt={product.name}
                    fill
                    className="object-cover"
                />
                </div>

                <div className="min-w-0 flex-1">
                <p className="text-xs text-black/40">ID #{product.id}</p>

                <h2 className="font-serif text-xl mt-1!">
                    {product.name}
                </h2>

                <p className="text-sm text-black/50 mt-1!">
                    £{Number(product.price).toFixed(2)}
                </p>

                {product.weightgrams && (
                    <p className="text-xs text-black/40 mt-1!">
                    {product.weightgrams}g
                    </p>
                )}

                <p
                    className={`text-xs font-semibold mt-1! ${
                    product.isactive ? "text-green-600" : "text-red-500"
                    }`}
                >
                    {product.isactive ? "ACTIVE" : "ARCHIVED"}
                </p>
                </div>

                <span className="text-sm font-medium text-[#683c51]">
                {product.isactive ? "EDIT →" : "VIEW →"}
                </span>
            </Link>
))}
      </div>
    </div>
  );
}