import { canManageShop } from "@/app/lib/admin-access";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
    <div className="max-w-[1200px] mx-auto px-4 md:px-8">
      <div className="flex flex-wrap gap-5 border-b border-black/10 pb-4 mb-8!">
        <Link href="/admin" className="text-sm font-semibold text-[#683c51]">
          DASHBOARD
        </Link>

        <Link href="/admin/products" className="text-sm font-semibold text-[#683c51]">
          PRODUCTS
        </Link>

        <Link href="/admin/products/new" className="text-sm font-semibold text-[#683c51]">
          ADD PRODUCT
        </Link>
      </div>

      {children}
    </div>
  );
}