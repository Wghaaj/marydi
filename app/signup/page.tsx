"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function SignUpPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await authClient.signUp.email({
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      phone,
      email,
      password,
      callbackURL: `${window.location.origin}/account`,
    });

    if (error) {
      setError(error.message || "Unable to create account.");
      setLoading(false);
      return;
    }

    window.location.href = `/verify-email?email=${encodeURIComponent(email)}`;
  }

  return (
    <main className="text-[#302823] ">
      <div className="max-w-[520px] mx-auto">
        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">CREATE ACCOUNT</p>
        <h1 className="font-serif text-5xl mt-3!">Join MaRyDi</h1>
        <p className="text-sm text-black/50 mt-4!">Save your details and keep track of your orders.</p>

        <form onSubmit={handleSubmit} className="mt-8! space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <input required value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" className="h-[52px] m-0! mb-4! rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />
            <input required value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" className="h-[52px] mb-4! rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />
          </div>

          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full mb-4! h-[52px] rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />

          <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ""))} pattern="^\+[1-9][0-9]{7,14}$" placeholder="+44xxxxxxxxxx" title="Enter your phone number with country code, for example +44xxxxxxxxxx" autoComplete="tel"
            className="w-full h-[52px] rounded-[16px] mb-4! border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />

          <input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password — minimum 8 characters" className="w-full h-[52px] mb-4! rounded-[16px] border border-black/15 bg-transparent px-4! outline-none focus:border-[#914c68]" />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="w-full h-[54px] rounded-full bg-[#683c51] text-white text-sm font-semibold disabled:opacity-50">
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>
        </form>

        <p className="text-sm text-center text-black/50 mt-6!">Already have an account? <Link href="/login" className="text-[#683c51]">Log in</Link></p>
      </div>
    </main>
  );
}