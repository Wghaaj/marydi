import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <main className="bg-[#f8f3eb] min-h-[65vh] flex items-center justify-center px-5 py-20">
      <div className="max-w-[600px] text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#914c68]">ORDER RECEIVED</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-4">Thank you</h1>
        <p className="text-black/50 leading-7 mt-5">Your payment was completed successfully. We'll send you the order details and keep you updated.</p>
        <Link href="/products" className="inline-flex mt-8 h-[50px] px-8 items-center justify-center rounded-full border border-[#683c51] text-[#683c51]">CONTINUE SHOPPING</Link>
      </div>
    </main>
  );
}