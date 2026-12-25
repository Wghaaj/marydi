import { canManageShop } from "@/app/lib/admin-access";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";

export default async function AdminPage() {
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

  return (
    <div className="max-w-[1100px] m-0! mx-12! text-[#302823]">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">
        ADMIN
      </p>

      <Link href="/account/security" className="underline">Account security</Link>
      <h1 className="font-serif text-4xl mt-3!">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8! m-0!">
        <Link href="/admin/products"
          className="rounded-[22px] border border-black/10 p-6 hover:border-[#914c68] transition m-0!">
          <h2 className="font-serif text-2xl">Products</h2>
          <p className="text-sm text-black/50 mt-2!">
            View, add, edit and delete products.
          </p>
        </Link>

        <Link href="/admin/products/new"
          className="rounded-[22px] border m-0! border-black/10 p-6 hover:border-[#914c68] transition">
          <h2 className="font-serif text-2xl">Add product</h2>
          <p className="text-sm text-black/50 mt-2!">
            Create a new product.
          </p>
        </Link>
      </div>
    </div>
  );
}