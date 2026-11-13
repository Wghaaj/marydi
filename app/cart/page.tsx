"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useCart } from "@/app/context/cartContext";

export default function CartPage() {
  const { cart, removeFromCart, increaseQuantity, decreaseQuantity } = useCart();

  const [prices, setPrices] = useState<Record<number, number>>({});
  const [subtotal, setSubtotal] = useState(0);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getQuote() {
      if (cart.length === 0) {
        setPrices({});
        setSubtotal(0);
        return;
      }

      setQuoteLoading(true);
      setError("");

      try {
        const response = await fetch("/api/cart/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map(item => ({
              id: item.id,
              quantity: item.quantity,
            })),
          }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "Unable to update prices.");

        setPrices(data.prices);
        setSubtotal(data.subtotal);
      } catch (error) {
        setPrices({});
        setError(error instanceof Error ? error.message : "Unable to update prices.");
      } finally {
        setQuoteLoading(false);
      }
    }

    getQuote();
  }, [cart]);

  async function checkout() {
    setCheckoutLoading(true);
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity,
            colors: item.colors,
            scent: item.scent,
            comment: item.comment,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Checkout failed.");
      if (!data.url) throw new Error("Stripe checkout URL was not returned.");

      window.location.href = data.url;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Checkout failed.");
      setCheckoutLoading(false);
    }
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-[60vh] px-5! text-center">
        <p className="text-xs tracking-[0.2em] text-[#914c68] font-semibold">YOUR ORDER</p>
        <h1 className="font-serif text-5xl mt-3!">Your cart is empty</h1>
        <p className="text-black/50 mt-4!">Find something beautiful to add to your order.</p>
        <Link href="/products" className="inline-flex mt-8! h-[50px] px-8! items-center justify-center rounded-full bg-[#683c51] text-white text-sm font-semibold">VIEW PRODUCTS</Link>
      </main>
    );
  }

  return (
    <main className="text-[#302823]">
      <div className="max-w-[1180px] mx-auto px-5! md:px-8!">

        <div>
          <p className="text-xs tracking-[0.2em] text-[#914c68] font-semibold">YOUR ORDER</p>
          <h1 className="font-serif text-5xl md:text-6xl mt-2!">Your cart</h1>
          <p className="text-sm text-black/50 mt-3!">Review your bouquet details before continuing to secure checkout.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_370px] gap-8 lg:gap-10 mt-10!">

          <section className="rounded-[22px] border border-black/10 bg-white/35 px-5! md:px-7!">
            {cart.map((item, index) => {
              const databasePrice = prices[item.id];
              const itemTotal = databasePrice !== undefined ? databasePrice * item.quantity : null;

              return (
                <div key={`${item.id}-${index}`} className="grid grid-cols-[100px_1fr] md:grid-cols-[130px_1fr_auto] gap-4 md:gap-6 py-6! border-b border-black/10 last:border-b-0">

                  <img src={item.image} alt={item.name} className="w-full aspect-square rounded-[18px] object-cover" />

                  <div className="min-w-0">
                    <h2 className="font-serif text-xl md:text-2xl">{item.name}</h2>

                    <div className="text-sm text-black/50 mt-3! space-y-1">
                      <p>Colours: <span className="text-black/75">{item.colors?.join(", ") || "None"}</span></p>
                      <p>Scent: <span className="text-black/75">{item.scent || "None"}</span></p>
                      {item.comment && <p>Comment: <span className="text-black/75">{item.comment}</span></p>}
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-5! md:hidden">
                      <div className="flex items-center justify-between border border-black/15 rounded-full h-[44px] w-[130px] px-4!">
                        <button type="button" disabled={item.quantity === 1} onClick={() => decreaseQuantity(index)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => increaseQuantity(index)}>+</button>
                      </div>

                      <p className="font-serif text-xl">{itemTotal === null ? "..." : `£${itemTotal.toFixed(2)}`}</p>
                    </div>

                    <button type="button" onClick={() => removeFromCart(index)} className="text-xs uppercase tracking-[0.12em] text-[#914c68] mt-4!">Remove</button>
                  </div>

                  <div className="hidden md:flex flex-col items-end gap-5">
                    <p className="font-serif text-2xl">{itemTotal === null ? "..." : `£${itemTotal.toFixed(2)}`}</p>

                    <div className="flex items-center justify-between border border-black/15 rounded-full h-[44px] w-[130px] px-4!">
                      <button type="button" disabled={item.quantity === 1} onClick={() => decreaseQuantity(index)}>−</button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => increaseQuantity(index)}>+</button>
                    </div>
                  </div>

                </div>
              );
            })}

            <div className="py-5! flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <Link href="/products" className="text-sm text-[#683c51] m-0!">← Continue shopping</Link>
            </div>
          </section>

          <aside className="lg:sticky lg:top-6 self-start rounded-[22px] border border-black/10 bg-white/55 p-6!">

            <p className="text-xs tracking-[0.18em] font-bold text-[#914c68]">SUMMARY</p>
            <h2 className="font-serif text-3xl mt-2!">Order summary</h2>

            <div className="mt-7! space-y-4 text-sm">
              <div className="flex justify-between gap-5">
                <span className="text-black/50 m-0!">Subtotal</span>
                <span className="m-0!">{quoteLoading ? "..." : `£${subtotal.toFixed(2)}`}</span>
              </div>

              <div className="flex justify-between gap-5">
                <span className="text-black/50 m-0!">Delivery</span>
                <span className="text-right m-0!">Calculated at checkout</span>
              </div>
            </div>

            <div className="border-t border-black/10 mt-5! pt-5! flex justify-between items-end">
              <span className="font-semibold m-0!">Estimated total</span>
              <span className="font-serif text-3xl">{quoteLoading ? "..." : `£${subtotal.toFixed(2)}`}</span>
            </div>

            <button type="button" disabled={quoteLoading || checkoutLoading || !!error} onClick={checkout} className="w-full h-[54px] mt-6! rounded-full bg-[#683c51] text-white text-sm font-semibold tracking-[0.05em] disabled:opacity-50">
              {checkoutLoading ? "OPENING CHECKOUT..." : "PROCEED TO SECURE CHECKOUT →"}
            </button>

            <div className="flex max-w-[fit-content] gap-2 mt-3! text-xs text-black/45">
              <Lock size={13} />
              <span className="m-0!">Secure checkout powered by Stripe</span>
            </div>

            {error && <p className="text-sm text-red-600 mt-4!">{error}</p>}

            <div className="flex items-center gap-4 my-6!">
              <div className="h-px bg-black/10 flex-1" />
              <span className="text-xs text-black/40">OR</span>
              <div className="h-px bg-black/10 flex-1" />
            </div>

            <div className="rounded-[18px] bg-[#f1e7df] p-5!">
              <h3 className="font-serif text-2xl">Not ready to pay?</h3>
              <p className="text-sm leading-6 text-black/50 mt-2!">Send us your order request instead. No payment will be taken — we'll contact you to discuss everything first.</p>

              <Link href="/order-request" className="flex w-full h-[48px] mt-5! items-center justify-center rounded-full border border-[#683c51] text-[#683c51] text-xs font-semibold tracking-[0.06em]">
                REQUEST THIS ORDER
              </Link>
            </div>

          </aside>
        </div>
      </div>
    </main>
  );
}