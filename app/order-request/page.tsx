"use client";

import ProductPhoto from "@/app/ui/product-photo";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { useCart } from "@/app/context/cartContext";

export default function OrderRequestPage() {
  const { cart, clearCart } = useCart();

  const [prices, setPrices] = useState<Record<number, number>>({});
  const [subtotal, setSubtotal] = useState(0);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    async function getQuote() {
      if (cart.length === 0) return;

      setQuoteLoading(true);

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

        if (!response.ok) throw new Error(data.error || "Unable to load current prices.");

        setPrices(data.prices);
        setSubtotal(data.subtotal);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load current prices.");
      } finally {
        setQuoteLoading(false);
      }
    }

    getQuote();
  }, [cart]);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSending(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const website = String(form.get("website") || "");

    try {
      const response = await fetch("/api/order-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          website,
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

      if (!response.ok) throw new Error(data.error || "Unable to send request.");

      setSent(true);
      clearCart();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to send request.");
    } finally {
      setSending(false);
    }
  }

  if (!sent && cart.length === 0) {
    return (
      <main className="px-5! py-20! text-center">
        <h1 className="font-serif text-5xl">Your cart is empty</h1>
        <Link href="/products" className="inline-flex mt-8! h-[50px] px-8! items-center justify-center rounded-full bg-[#683c51] text-white">VIEW PRODUCTS</Link>
      </main>
    );
  }

  if (sent) {
    return (
      <main className="px-5! py-20!">
        <div className="max-w-[620px] mx-auto text-center">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">REQUEST SENT</p>
          <h1 className="font-serif text-5xl mt-4">We'll be in touch</h1>
          <p className="text-black/50 leading-7 mt-5">Your order request has been sent successfully. No payment has been taken. We'll contact you using the details you provided.</p>
          <Link href="/products" className="inline-flex mt-8! h-[50px] px-8! items-center justify-center rounded-full border border-[#683c51] text-[#683c51]">CONTINUE SHOPPING</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="text-[#302823]">
      <div className="max-w-[1050px] mx-auto px-5! md:px-8! py-10! md:py-16!">

        <Link href="/cart" className="text-sm text-[#683c51]">← Back to cart</Link>

        <div className="mt-8!">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ORDER REQUEST</p>
          <h1 className="font-serif text-5xl md:text-6xl mt-3">Let's talk first</h1>
          <p className="max-w-[560px] text-sm md:text-base text-black/50 leading-7 mt-4!">Not completely sure yet? Send us your selected products and contact details. We'll get in touch before anything is confirmed or paid.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 mt-10!">

          <form onSubmit={submitRequest} className="rounded-[22px] border border-black/10 bg-white/40 p-6! md:p-8!">

            <h2 className="font-serif text-3xl">Your details</h2>
            <p className="text-sm text-black/45 mt-2!">We'll only use these details to contact you about this request.</p>

            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8!">
              <div>
                <label className="text-xs font-bold tracking-[0.14em]">FIRST NAME</label>
                <input required value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />
              </div>

              <div>
                <label className="text-xs font-bold tracking-[0.14em]">LAST NAME</label>
                <input required value={lastName} onChange={e => setLastName(e.target.value)} className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />
              </div>
            </div>

            <div className="mt-5!">
              <label className="text-xs font-bold tracking-[0.14em]">EMAIL</label>
              <div className="relative mt-2!">
                <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full h-[52px] rounded-[16px] border border-black/15 bg-transparent pl-11! pr-4! outline-none focus:border-[#914c68]" />
              </div>
            </div>

            <div className="mt-5!">
              <label className="text-xs font-bold tracking-[0.14em]">PHONE NUMBER</label>
              <div className="relative mt-2!">
                <Phone size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
                <input required type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ""))} pattern="^\+[1-9][0-9]{7,14}$" placeholder="+44xxxxxxxxxx" title="Enter your phone number with country code, for example +44xxxxxxxxxx" autoComplete="tel"
                    className="w-full h-[52px] rounded-[16px] border border-black/15 bg-transparent pl-11! pr-4! outline-none focus:border-[#914c68]" />              </div>
            </div>

            <label className="flex items-start gap-3 mt-7! text-sm text-black/55">
              <input required type="checkbox" className="mt-1" />
              <span>I understand this is an order request only. No payment will be taken and the order is not confirmed until MaRyDi contacts me.</span>
            </label>

            {error && <p className="text-sm text-red-600 mt-5!">{error}</p>}

            <button disabled={sending} type="submit" className="w-full h-[54px] mt-7! rounded-full bg-[#683c51] text-white text-sm font-semibold tracking-[0.06em] disabled:opacity-50">
              {sending ? "SENDING..." : "SEND ORDER REQUEST →"}
            </button>

          </form>

          <aside className="rounded-[22px] bg-[#f1e7df] p-6! self-start">

            <p className="text-xs tracking-[0.18em] font-bold text-[#914c68]">YOUR SELECTION</p>

            <div className="mt-5! space-y-5">
              {cart.map((item, index) => {
                const price = prices[item.id];

                return (
                  <div key={`${item.id}-${index}`} className="flex gap-4 border-b border-black/10 pb-5 last:border-0">
                    <ProductPhoto sizes="72px" src={item.image} alt={item.name} className="w-[72px] h-[72px] rounded-[14px] object-cover" />

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-lg leading-tight">{item.name}</h3>
                      <p className="text-xs text-black/45 mt-2">Qty: {item.quantity}</p>
                      <p className="text-xs text-black/45">{item.colors?.join(", ")}</p>
                    </div>

                    <p className="text-sm">{price === undefined ? "..." : `£${(price * item.quantity).toFixed(2)}`}</p>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-black/10 mt-5! pt-5! flex justify-between">
              <span className="font-semibold">Current total</span>
              <span className="font-serif text-2xl">{quoteLoading ? "..." : `£${subtotal.toFixed(2)}`}</span>
            </div>

            <div className="rounded-[16px] bg-white/50 p-4 mt-5!">
              <p className="text-sm font-semibold">No payment today</p>
              <p className="text-xs text-black/45 leading-5 mt-1!">We'll receive your selection by email and contact you before anything moves forward.</p>
            </div>

          </aside>

        </div>
      </div>
    </main>
  );
}