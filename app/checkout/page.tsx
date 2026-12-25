"use client";

import ProductPhoto from "@/app/ui/product-photo";
import { FormEvent, useEffect, useState } from "react";
import { rememberCheckout } from "@/app/context/cart-storage";
import { useCart } from "@/app/context/cartContext";
import { authClient } from "@/app/lib/auth-client";

type Quote = {
  subtotal: number;
  shipping: number;
  total: number;
};

export default function CheckoutPage() {
  const { cart } = useCart();
  const { data: session } = authClient.useSession();

  const [fulfilmentMethod, setFulfilmentMethod] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");

  const [isGift, setIsGift] = useState(false);
  const [occasion, setOccasion] = useState("");
  const [giftRecipientName, setGiftRecipientName] = useState("");

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [loadingQuote, setLoadingQuote] = useState(false);

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState("");

  useEffect(() => {
    if (!session?.user) return;

    setFullName(`${session.user.firstName || ""} ${session.user.lastName || ""}`.trim());
    setEmail(session.user.email || "");
    setPhone(session.user.phone || "");
  }, [session]);

  useEffect(() => {
  const params = new URLSearchParams(window.location.search);

  if (params.get("payment") === "cancelled") {
    setPaymentNotice("Payment was not completed. No payment has been taken.");
  }
}, []);

  useEffect(() => {
    if (cart.length === 0) return;

    if (fulfilmentMethod === "DELIVERY" && postcode.trim().length < 5) {
      setQuote(null);
      setQuoteError("");
      return;
    }

    async function loadQuote() {
      setLoadingQuote(true);
      setQuoteError("");

      const response = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfilmentMethod,
          postcode,
          items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setQuote(null);
        setQuoteError(data.error || "Unable to calculate delivery.");
        setLoadingQuote(false);
        return;
      }

      setQuote(data);
      setLoadingQuote(false);
    }

    loadQuote();
  }, [cart, fulfilmentMethod, postcode]);

  async function handlePay(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!quote) {
    setQuoteError("Unable to calculate your order total.");
    return;
  }

  setPaymentLoading(true);
  setQuoteError("");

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

        fulfilmentMethod,
        fullName,
        email,
        phone,

        addressLine1,
        addressLine2,
        city,
        postcode,

        isGift,
        occasion,
        giftRecipientName,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to start payment.");
    }

    if (!data.url) {
      throw new Error("Stripe checkout URL was not returned.");
    }

    rememberCheckout(data.orderId, cart);
    window.location.href = data.url;
  } catch (error) {
    setQuoteError(error instanceof Error ? error.message : "Unable to start payment.");
    setPaymentLoading(false);
  }
}

  if (cart.length === 0) {
    return (
      <div className="max-w-[700px]">
        <h1 className="font-serif text-5xl">Checkout</h1>
        <p className="text-black/50 mt-4!">Your basket is empty.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-12!">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">CHECKOUT</p>
      <h1 className="font-serif text-5xl mt-3!">Complete Your Order</h1>
      {paymentNotice && <p className="mt-5! rounded-[16px] bg-[#f1e7df] p-4 text-sm text-[#683c51]">{paymentNotice}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 mt-10!">
        <form onSubmit={handlePay} className="max-w-[760px]">

          <section>
            <h2 className="font-serif text-2xl">Your Items</h2>

            <div className="flex flex-col gap-4 mt-5! m-0!">
              {cart.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex m-0! gap-4 rounded-[20px] border border-black/10 p-4">
                  <ProductPhoto sizes="80px" src={item.image} alt={item.name} className="w-20 h-20 rounded-[14px] object-cover m-0!" />

                  <div className="m-0!">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-black/50 mt-1!">Quantity: {item.quantity}</p>
                    <p className="text-sm text-black/50">Scent: {item.scent}</p>
                    <p className="text-sm text-black/50">Colours: {item.colors.join(", ")}</p>
                    {item.comment && <p className="text-sm text-black/50">Request: {item.comment}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10!">
            <h2 className="font-serif text-2xl">Fulfilment</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5!">
              <label className={`rounded-[20px] border p-5 cursor-pointer ${fulfilmentMethod === "PICKUP" ? "border-[#914c68]" : "border-black/10"}`}>
                <input type="radio" name="fulfilment" checked={fulfilmentMethod === "PICKUP"} onChange={() => setFulfilmentMethod("PICKUP")} />
                <span className="ml-3! font-medium">Self pick-up</span>
                <p className="text-sm text-black/50 mt-2!">Free collection. Address will be emailed when your order is ready.</p>
              </label>

              <label className={`rounded-[20px] border p-5 cursor-pointer ${fulfilmentMethod === "DELIVERY" ? "border-[#914c68]" : "border-black/10"}`}>
                <input type="radio" name="fulfilment" checked={fulfilmentMethod === "DELIVERY"} onChange={() => setFulfilmentMethod("DELIVERY")} />
                <span className="ml-3! font-medium">Delivery</span>
                <p className="text-sm text-black/50 mt-2!">Evri Standard UK delivery calculated by parcel weight.</p>
              </label>
            </div>
          </section>

          <section className="mt-10!">
            <h2 className="font-serif text-2xl">Contact Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5! m-0!">
              <div className="flex flex-col m-0!">
                <label className="text-sm font-medium m-0!">Full name *</label>
                <input required value={fullName} onChange={e => setFullName(e.target.value)}
                  className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
              </div>

              <div className="flex flex-col m-0!">
                <label className="text-sm m-0! font-medium">Email *</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
              </div>

              <div className="flex flex-col m-0!">
                <label className="text-sm font-medium m-0!">Phone *</label>
                <input required type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ""))} pattern="^\+[1-9][0-9]{7,14}$" placeholder="+447493208453"
                  className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
              </div>
            </div>
          </section>

          {fulfilmentMethod === "DELIVERY" && (
            <section className="mt-10!">
              <h2 className="font-serif text-2xl">Delivery Address</h2>
              <p className="text-sm text-[#914c68] mt-2!">UK delivery only at the moment.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5! m-0!">
                <div className="sm:col-span-2 flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">Address line 1 *</label>
                  <input required value={addressLine1} onChange={e => setAddressLine1(e.target.value)}
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                </div>

                <div className="sm:col-span-2 flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">Address line 2</label>
                  <input value={addressLine2} onChange={e => setAddressLine2(e.target.value)}
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                </div>

                <div className="flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">City *</label>
                  <input required value={city} onChange={e => setCity(e.target.value)}
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                </div>

                <div className="flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">Postcode *</label>
                  <input required value={postcode} onChange={e => setPostcode(e.target.value.toUpperCase())}
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                </div>
              </div>

              {quoteError && <p className="text-sm text-red-600 mt-4!">{quoteError}</p>}
            </section>
          )}

          <section className="mt-10!">
            <label className="flex items-center gap-3 cursor-pointer max-w-fit m-0!">
              <input type="checkbox" checked={isGift} onChange={e => setIsGift(e.target.checked)} />
              <span className="font-medium">This order is a gift</span>
            </label>

            {isGift && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5!">
                <div className="flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">Occasion *</label>
                  <input required value={occasion} onChange={e => setOccasion(e.target.value)} placeholder="Birthday, Anniversary..."
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                </div>

                <div className="flex flex-col m-0!">
                  <label className="text-sm font-medium m-0!">Recipient name *</label>
                  <input required value={giftRecipientName} onChange={e => setGiftRecipientName(e.target.value)}
                    className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
                  <p className="text-xs text-black/40 mt-2!">This name will be printed on the gift sticker.</p>
                </div>
              </div>
            )}
          </section>

          <button type="submit" disabled={!quote || loadingQuote || paymentLoading} className="h-[54px] mt-10! rounded-full bg-[#683c51] px-10 text-sm font-semibold text-white disabled:opacity-40">
            {paymentLoading ? "OPENING SECURE PAYMENT..." : "PAY SECURELY"}
          </button>
        </form>

        <aside className="h-fit rounded-[24px] border border-black/10 p-6 lg:sticky lg:top-8">
          <h2 className="font-serif text-2xl">Order Summary</h2>

          <div className="flex justify-between mt-6! text-sm">
            <span>Items</span>
            <span>{quote ? `£${quote.subtotal.toFixed(2)}` : "—"}</span>
          </div>

          <div className="flex justify-between mt-3! text-sm">
            <span>Delivery</span>
            <span>
              {fulfilmentMethod === "PICKUP" ? "FREE" : quote ? `£${quote.shipping.toFixed(2)}` : "—"}
            </span>
          </div>

          <div className="flex justify-between mt-5! pt-5! border-t border-black/10 text-lg font-semibold">
            <span>Total</span>
            <span>{quote ? `£${quote.total.toFixed(2)}` : "—"}</span>
          </div>

          {loadingQuote && <p className="text-xs text-black/40 mt-4!">Calculating delivery...</p>}

          {fulfilmentMethod === "PICKUP" && (
            <p className="text-xs text-black/50 mt-5!">Collection is free. The collection address will be emailed once your handmade order is ready.</p>
          )}
        </aside>
      </div>
    </div>
  );
}