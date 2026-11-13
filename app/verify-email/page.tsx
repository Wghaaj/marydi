"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") || "");
  }, []);

  return (
    <div className="w-full max-w-[500px] text-center">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ACCOUNT CREATED</p>
      <h1 className="font-serif text-5xl mt-3!">Check Your Email</h1>

      <p className="text-sm text-black/50 mt-4!">Your account has been created successfully.</p>
      <p className="text-sm text-black/50 mt-2!">Please verify your email before logging in.</p>

      {email && <p className="text-sm font-medium mt-5!">{email}</p>}

      <Link href="/login" className="inline-block mt-7! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">
        GO TO LOGIN
      </Link>
    </div>
  );
}