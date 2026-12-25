"use client";

import ProductPhoto from "@/app/ui/product-photo";
import Link from "next/link";
import { useEffect, useState } from "react";

type Order = {
  id: number;
  total: string;
  status: string;
  deliveryaddress: string | null;
  orderitem: {
    id: number;
    quantity: number;
    price: string;
    product: { name: string; image1: string };
    scent: { name: string };
    orderitemcolour: { colour: { name: string } }[];
  }[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/account/orders")
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <main className="min-h-screen px-5 pt-20">Loading...</main>;

  return (
    <div className="w-full px-10">
        <Link href="/account" className="text-sm text-black/50 hover:text-[#683c51]">← BACK TO ACCOUNT</Link>

        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68] mt-8!">MY ACCOUNT</p>
        <h1 className="font-serif text-5xl mt-3!">My Orders</h1>

        {orders.length === 0 ? (
          <div className="mt-10! rounded-[24px] border border-black/10 p-8 text-center">
            <h2 className="font-serif text-2xl">No orders yet</h2>
            <p className="text-sm text-black/50 mt-2!">Your completed orders will appear here.</p>
            <Link href="/products" className="inline-block mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">SHOP PRODUCTS</Link>
          </div>
        ) : (
          <div className="mt-5! md:mt-10! grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 justify-items-start max-w-[fit-content]">
            {orders.map(order => (
              <Link key={order.id} href={`/account/orders/${order.id}`} className="block rounded-[24px] border border-black/10 p-6 mt-5! md:m-0! transition hover:border-[#914c68]">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="text-sm text-black/40">Order #{order.id}</p>
                    <h2 className="font-serif text-2xl mt-1!">£{Number(order.total).toFixed(2)}</h2>
                  </div>

                  <span className="h-fit rounded-full bg-black/5 px-4 py-2 text-xs font-semibold">{order.status}</span>
                </div>

                <div className="mt-5! space-y-4">
                  {order.orderitem.map(item => (
                    <div key={item.id} className="flex gap-4 border-t border-black/10 pt-4! mt-4!">
                      <ProductPhoto sizes="80px" src={item.product.image1} alt={item.product.name} className="w-20 h-20 rounded-[14px] object-cover" />

                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-black/50 mt-1!">Quantity: {item.quantity}</p>
                        <p className="text-sm text-black/50">Scent: {item.scent.name}</p>
                        <p className="text-sm text-black/50">Colours: {item.orderitemcolour.map(c => c.colour.name).join(", ")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}