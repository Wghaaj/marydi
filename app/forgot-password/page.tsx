"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { error } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw new Error("Reset request failed");
      setMessage("If an account exists for this email, check your inbox and spam folder for a reset link.");
    } catch {
      setMessage("We couldn't process your request. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <Link href="/login" className="text-sm text-black/50 hover:text-[#683c51] ml-12!">← BACK TO LOGIN</Link>

      <div className="mt-8! max-w-[500px]">
        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ACCOUNT RECOVERY</p>
        <h1 className="font-serif text-5xl mt-3!">Forgot Password?</h1>
        <p className="text-sm text-black/50 mt-3!">Enter your email and we'll send you a password reset link.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8! max-w-[500px]">
        <label className="text-sm font-medium">Email</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"
          className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />

        {message && <p role="status" className="text-sm text-[#683c51] mt-4!">{message}</p>}

        <button disabled={loading} className="w-full h-[52px] mt-6! rounded-full bg-[#683c51] text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "SENDING..." : "SEND RESET LINK"}
        </button>
      </form>
    </div>
  );
}