"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      setError("Incorrect email or password.");
      setLoading(false);
      return;
    }

    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      window.location.replace("/login/verify");
      return;
    }

    const { data: session } = await authClient.getSession();

    if (session?.user?.role === "admin") {
      window.location.href = "/admin";
    } else {
      window.location.href = "/account";
    }
  }

  return (
    <main className="min-h-screen px-5 pt-20 md:pt-28 text-[#302823]">
      <div className="max-w-[480px] mx-auto">
        <div className="text-center">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">WELCOME BACK</p>
          <h1 className="font-serif text-5xl mt-3!">Log in</h1>
          <p className="text-sm text-black/50 mt-4!">Log in to view your orders and account details.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4! space-y-5">
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" autoComplete="email"
            className="w-full h-[52px] rounded-[16px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]" />

          <input required type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password"
            className="w-full h-[52px] my-4! rounded-[16px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]" />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="w-full h-[54px] rounded-full bg-[#683c51] text-white text-sm font-semibold disabled:opacity-50">
            {loading ? "LOGGING IN..." : "LOG IN"}
          </button>
        </form>

        <p className="text-sm text-center text-black/50 mt-6!">
          Don't have an account? <Link href="/signup" className="text-[#683c51] font-medium">Create one</Link>
        </p>
        <div className=" mt-2! text-center">
            <Link href="/forgot-password" className="text-sm text-[#683c51] hover:underline">Forgot password?</Link>
        </div>
      </div>
    </main>
  );
}