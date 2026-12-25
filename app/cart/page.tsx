"use client";

import ProductPhoto from "@/app/ui/product-photo";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useCart } from "@/app/context/cartContext";

export default function CartPage() {
  const { cart, removeFromCart, increaseQuantity, decreaseQuantity } = useCart();

  const [prices, setPrices] = useState<Record<number, number>>({});
  const [subtotal, setSubtotal] = useState(0);
  const [quoteLoading, setQuoteLoading] = useState(false);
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

  if (cart.length === 0) {
    return (
      <main className="min-h-[60vh] text-center">
        <p className="text-xs tracking-[0.2em] text-[#914c68] font-semibold">YOUR ORDER</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-3!">Your cart is empty</h1>
        <p className="text-black/50 mt-4!">Find something beautiful to add to your order.</p>

        <Link href="/products" className="inline-flex mt-8! h-[50px] px-8! items-center justify-center rounded-full bg-[#683c51] text-white text-sm font-semibold">
          VIEW PRODUCTS
        </Link>
      </main>
    );
  }

  return (
      <div className="max-w-[1180px] mx-12!">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#914c68] font-semibold">YOUR ORDER</p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl mt-2!">Your cart</h1>
          <p className="text-sm sm:text-base text-black/50 mt-3! max-w-[560px]">
            Review your bouquet details before continuing to checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_370px] gap-6 lg:gap-10 mt-8! sm:mt-10!">
          <section className="rounded-[22px] border border-black/10 bg-white/35 px-4! sm:px-5! md:px-7!">
            {cart.map((item, index) => {
              const databasePrice = prices[item.id];
              const itemTotal = databasePrice !== undefined ? databasePrice * item.quantity : null;

              return (
                <div key={`${item.id}-${index}`} className="py-5! sm:py-6! border-b border-black/10 last:border-b-0">
                  <div className="md:hidden">
                    <div className="grid grid-cols-[90px_1fr] gap-4 items-start">
                      <ProductPhoto sizes="90px" src={item.image} alt={item.name} className="h-[90px] w-[90px] rounded-[16px] object-cover" />

                      <div className="min-w-0">
                        <h2 className="font-serif text-xl leading-tight">{item.name}</h2>

                        <div className="text-sm text-black/50 mt-3! space-y-1">
                          <p>Colours: <span className="text-black/75">{item.colors?.join(", ") || "None"}</span></p>
                          <p>Scent: <span className="text-black/75">{item.scent || "None"}</span></p>
                        </div>
                      </div>
                    </div>

                    {item.comment && (
                      <p className="text-sm text-black/50 mt-4!">
                        Comment: <span className="text-black/75">{item.comment}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-4 mt-5!">
                      <div className="flex items-center justify-between border border-black/15 rounded-full h-[44px] w-[125px] px-4!">
                        <button type="button" disabled={item.quantity === 1} onClick={() => decreaseQuantity(index)} className="text-lg disabled:opacity-30">−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => increaseQuantity(index)} className="text-lg">+</button>
                      </div>

                      <p className="font-serif text-xl whitespace-nowrap">
                        {itemTotal === null ? "..." : `£${itemTotal.toFixed(2)}`}
                      </p>
                    </div>

                    <button type="button" onClick={() => removeFromCart(index)} className="text-xs uppercase tracking-[0.12em] text-[#914c68] mt-5!">
                      Remove
                    </button>
                  </div>

                  <div className="hidden md:grid md:grid-cols-[130px_1fr_auto] gap-6">
                    <ProductPhoto sizes="130px" src={item.image} alt={item.name} className="h-[130px] w-[130px] rounded-[18px] object-cover" />

                    <div className="min-w-0">
                      <h2 className="font-serif text-2xl">{item.name}</h2>

                      <div className="text-sm text-black/50 mt-3! space-y-1">
                        <p>Colours: <span className="text-black/75">{item.colors?.join(", ") || "None"}</span></p>
                        <p>Scent: <span className="text-black/75">{item.scent || "None"}</span></p>
                        {item.comment && <p>Comment: <span className="text-black/75">{item.comment}</span></p>}
                      </div>

                      <button type="button" onClick={() => removeFromCart(index)} className="text-xs uppercase tracking-[0.12em] text-[#914c68] mt-4!">
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-col items-end gap-5">
                      <p className="font-serif text-2xl whitespace-nowrap">
                        {itemTotal === null ? "..." : `£${itemTotal.toFixed(2)}`}
                      </p>

                      <div className="flex items-center justify-between border border-black/15 rounded-full h-[44px] w-[130px] px-4!">
                        <button type="button" disabled={item.quantity === 1} onClick={() => decreaseQuantity(index)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => increaseQuantity(index)}>+</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="py-5!">
              <Link href="/products" className="text-sm text-[#683c51] m-0!">← Continue shopping</Link>
            </div>
          </section>

          <aside className="lg:sticky lg:top-6 self-start rounded-[22px] border border-black/10 bg-white/55 p-5! sm:p-6!">
            <p className="text-xs tracking-[0.18em] font-bold text-[#914c68]">SUMMARY</p>
            <h2 className="font-serif text-2xl sm:text-3xl mt-2!">Order summary</h2>

            <div className="mt-6! space-y-4 text-sm">
              <div className="flex justify-between gap-5">
                <span className="text-black/50 m-0!">Subtotal</span>
                <span className="m-0!">{quoteLoading ? "..." : `£${subtotal.toFixed(2)}`}</span>
              </div>

              <div className="flex justify-between gap-5">
                <span className="text-black/50 m-0!">Delivery</span>
                <span className="text-right m-0!">Calculated at checkout</span>
              </div>
            </div>

            <div className="border-t border-black/10 mt-5! pt-5! flex justify-between items-end gap-4">
              <span className="font-semibold m-0!">Estimated total</span>
              <span className="font-serif text-2xl sm:text-3xl whitespace-nowrap">
                {quoteLoading ? "..." : `£${subtotal.toFixed(2)}`}
              </span>
            </div>

            {quoteLoading || error ? (
              <button disabled className="h-[54px] mt-6! rounded-full bg-[#683c51] px-6! text-white text-sm font-semibold tracking-[0.05em] opacity-50 block min-w-full">
                PROCEED TO CHECKOUT →
              </button>
            ) : (
              <Link href="/checkout" className="flex h-[54px] mt-6! items-center justify-center rounded-full bg-[#683c51] px-6! text-white text-sm font-semibold tracking-[0.05em] min-w-full">
                PROCEED TO CHECKOUT →
              </Link>
            )}

            <div className="flex max-w-[fit-content] gap-2 mt-3! text-xs text-black/45">
              <Lock size={13} className="shrink-0 mt-[1px]" />
              <span className="m-0!">Secure payment powered by Stripe</span>
            </div>

            {error && <p className="text-sm text-red-600 mt-4!">{error}</p>}

            <div className="flex items-center gap-4 my-6!">
              <div className="h-px bg-black/10 flex-1" />
              <span className="text-xs text-black/40">OR</span>
              <div className="h-px bg-black/10 flex-1" />
            </div>

            <div className="rounded-[18px] bg-[#f1e7df] p-5!">
              <h3 className="font-serif text-2xl">Not ready to pay?</h3>

              <p className="text-sm leading-6 text-black/50 mt-2!">
                Send us your order request instead. No payment will be taken — we'll contact you to discuss everything first.
              </p>

              <Link href="/order-request" className="flex h-[48px] mt-5! items-center justify-center rounded-full border border-[#683c51] px-5! text-[#683c51] text-xs font-semibold tracking-[0.06em] min-w-full">
                REQUEST THIS ORDER
              </Link>
            </div>
          </aside>
        </div>
      </div>
  );
}