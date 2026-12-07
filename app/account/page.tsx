"use client";

import Link from "next/link";
import { useEffect } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function AccountPage() {
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (session?.user?.role === "admin") {
      window.location.replace("/admin");
    }
  }, [session]);

  async function logout() {
    await authClient.signOut();
    window.location.href = "/";
  }

  if (isPending || session?.user?.role === "admin") {
    return <div className="p-8">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="text-center">
        <h1 className="font-serif text-4xl">My Account</h1>
        <p className="mt-3! text-black/50">Please log in to view your account.</p>

        <Link href="/login"
          className="inline-block mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">
          LOG IN
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto p-10">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">MY ACCOUNT</p>

      <h1 className="font-serif text-5xl mt-3!">
        Hello, {session.user.firstName || session.user.name}
      </h1>

      <p className="text-black/50 mt-3!">{session.user.email}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10! m-0!">
        <Link href="/account/orders"
          className="rounded-[24px] border border-black/10 p-6! m-0! hover:border-[#914c68]">
          <h2 className="font-serif text-2xl">My Orders</h2>
          <p className="text-sm text-black/50 mt-2!">View your previous and current orders.</p>
        </Link>

        <Link href="/account/details"
          className="rounded-[24px] border border-black/10 p-6! m-0! hover:border-[#914c68]">
          <h2 className="font-serif text-2xl">My Details</h2>
          <p className="text-sm text-black/50 mt-2!">Manage your personal information.</p>
        </Link>

        <Link href="/account/addresses"
          className="rounded-[24px] border border-black/10 p-6! m-0! hover:border-[#914c68]">
          <h2 className="font-serif text-2xl">Addresses</h2>
          <p className="text-sm text-black/50 mt-2!">Manage your delivery addresses.</p>
        </Link>

        <Link href="/account/security"
          className="m-0! rounded-[24px] border border-black/10 p-6 hover:border-[#914c68]">
          <h2 className="font-serif text-2xl">Security</h2>
          <p className="text-sm text-black/50 mt-2!">Change your password and manage account security.</p>
        </Link>
      </div>

      <button onClick={logout}
        className="mt-10! text-sm font-semibold text-[#683c51]">
        LOG OUT
      </button>
    </div>
  );
}