import ProductPhoto from "@/app/ui/product-photo";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();

  const order = await prisma.customerorder.findFirst({
    where: { 
      id: orderId,
      customerid: Number(session.user.id),
      paymentstatus: "PAID",
    },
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

  if (!order) notFound();

  return (
    <main className="min-h-screen text-[#302823]">
      <div className="w-full max-w-[1400px] mx-auto px-16! lg:mx-0">

        <div className="text-center lg:text-left">
          <Link href="/account/orders" className="text-sm text-black/50 hover:text-[#683c51]">← BACK TO ORDERS</Link>
        </div>

        <div className="mt-8! flex flex-col items-center text-center gap-4 lg:flex-row lg:items-start lg:justify-between lg:text-left">
          <div className="m-0!">
            <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ORDER #{order.id}</p>
            <h1 className="font-serif text-4xl md:text-5xl mt-3!">Order Details</h1>
            <p className="text-sm text-black/50 mt-3!">
              {order.createdat.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="flex gap-2 lg:mt-1!">
            <span className="rounded-full bg-[#914c68]/10 px-4 py-2 text-xs font-semibold text-[#683c51]">{order.paymentstatus}</span>
          </div>
        </div>

        <div className="mt-8! grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 justify-items-center lg:justify-items-start">
          {order.orderitem.map(item => (
            <div key={item.id} className="w-full max-w-[430px] rounded-[24px] border border-black/10 p-5">
                <div className="flex gap-4 items-start">
                    <ProductPhoto sizes="96px" src={item.product.image1} alt={item.product.name} className="w-24 h-24 shrink-0 rounded-[16px] object-cover" />
                    <h2 className="font-serif text-xl leading-tight">{item.product.name}</h2>
                </div>

                <div className="mt-4! text-left">
                    <p className="text-sm text-black/50">Quantity: {item.quantity}</p>
                    <p className="text-sm text-black/50">Scent: {item.scent.name}</p>
                    <p className="text-sm text-black/50">Colours: {item.orderitemcolour.map(c => c.colour.name).join(", ") || "None"}</p>
                    {item.customrequest && <p className="text-sm text-black/50">Request: {item.customrequest}</p>}
                </div>

                <div className="mt-4! pt-4! border-t border-black/10 flex justify-end">
                    <p className="font-semibold">£{(Number(item.price) * item.quantity).toFixed(2)}</p>
                </div>
            </div>
          ))}
        </div>

        <div className="mt-8! m-0! grid grid-cols-1 md:grid-cols-2 gap-5 max-w-[fit-content]">
          <div className="rounded-[24px] border border-black/10 p-6 text-center lg:text-left">
            <h2 className="font-serif text-2xl">Delivery</h2>
            <p className="text-sm text-black/60 mt-4!">{order.deliveryaddress || "No delivery address available"}</p>
            {order.deliveryphone && <p className="text-sm text-black/60 mt-2!">{order.deliveryphone}</p>}
          </div>

          <div className="rounded-[24px] border border-black/10 p-6 text-center lg:text-left">
            <h2 className="font-serif text-2xl">Order Summary</h2>

            <div className="flex justify-between mt-4! text-sm">
              <span>Total</span>
              <span className="font-semibold">£{Number(order.total).toFixed(2)}</span>
            </div>

            <div className="flex justify-between mt-3! text-sm">
              <span>Payment</span>
              <span className="font-semibold">{order.paymentstatus}</span>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}