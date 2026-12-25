"use client";

import { FormEvent, useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, message, website }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to send your message.");
      setLoading(false);
      return;
    }

    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="max-w-[600px] mx-12!">
        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">CONTACT US</p>
        <h1 className="font-serif text-5xl mt-3!">Message Sent</h1>
        <p className="text-sm text-black/50 mt-4!">Thank you for contacting us. Your message has been sent successfully and we'll get back to you as soon as possible.</p>

        <button onClick={() => setSuccess(false)} className="h-[50px] mt-7! rounded-full bg-[#683c51] px-8 text-sm font-semibold text-white">
          SEND ANOTHER MESSAGE
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[700px] mx-12!">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">GET IN TOUCH</p>
      <h1 className="font-serif text-5xl mt-3!">Contact Us</h1>
      <p className="text-sm text-black/50 mt-3!">Have a question or need help with an order? Send us a message and we'll get back to you.</p>

      <form onSubmit={handleSubmit} className="mt-10! max-w-[550px] flex flex-col gap-5 m-0!">
        <input value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" />

        <div className="flex flex-col m-0!">
          <label className="text-sm font-medium m-0!">Name</label>
          <input required maxLength={100} value={name} onChange={e => setName(e.target.value)} autoComplete="name"
            className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        
        <div className="flex flex-col m-0!">
            <label className="text-sm font-medium m-0!">Email</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"
                className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        <div className="flex flex-col m-0!">
            <label className="text-sm font-medium m-0!">Phone</label>
            <input required type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ""))} pattern="^\+[1-9][0-9]{7,14}$" placeholder="+44xxxxxxxxxx"
                title="Enter your phone number with country code, for example +44xxxxxxxxxx" autoComplete="tel" className="h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        <div className="flex flex-col m-0!">
          <label className="text-sm font-medium m-0!">Message</label>
          <textarea required maxLength={3000} value={message} onChange={e => setMessage(e.target.value)} placeholder="How can we help?"
            className="min-h-[170px] mt-2! rounded-[16px] m-0! border border-black/15 p-4 outline-none resize-y focus:border-[#914c68]" />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button disabled={loading} className="h-[52px] self-start rounded-full bg-[#683c51] px-8 text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "SENDING..." : "SEND MESSAGE"}
        </button>
      </form>
    </div>
  );
}