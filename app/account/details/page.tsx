"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/app/lib/auth-client";

export default function AccountDetailsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user) return;

    setFirstName(session.user.firstName || "");
    setLastName(session.user.lastName || "");
    setPhone(session.user.phone || "");
  }, [session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    const { error } = await authClient.updateUser({
      name: `${firstName.trim()} ${lastName.trim()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
    });

    if (error) {
      setError(error.message || "Unable to update your details.");
      setLoading(false);
      return;
    }

    setMessage("Your details have been updated.");
    setLoading(false);
  }

  if (isPending) return <main className="min-h-screen px-5 pt-20">Loading...</main>;

  if (!session) {
    return (
      <main className="min-h-screen flex items-start justify-center pt-20 md:pt-28">
        <div className="text-center">
          <h1 className="font-serif text-4xl">My Details</h1>
          <p className="mt-3! text-black/50">Please log in to view your details.</p>
          <Link href="/login" className="inline-block mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">LOG IN</Link>
        </div>
      </main>
    );
  }

  return (
    <>
        <Link href="/account" className="text-sm text-black/50 hover:text-[#683c51] m-0! p-10">← BACK TO ACCOUNT</Link>

        <div className="max-w-[600px] mx-auto p-10">
            <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68] mt-8!">MY ACCOUNT</p>
            <h1 className="font-serif text-5xl mt-3!">My Details</h1>
            <p className="text-sm text-black/50 mt-3!">Update your personal information.</p>

            <form onSubmit={handleSubmit} className="mt-4! space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="m-0!">
                    <label className="text-sm font-medium ">First name</label>
                    <input required value={firstName} onChange={e => setFirstName(e.target.value)}
                        className="w-full h-[52px] rounded-[16px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]" />
                </div>

                <div className="m-0!">
                    <label className="text-sm font-medium">Last name</label>
                    <input required value={lastName} onChange={e => setLastName(e.target.value)}
                        className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]" />
                </div>
            </div>

            <div className="mt-5!">
                <label className="text-sm font-medium">Email</label>
                <input disabled value={session.user.email}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/10 bg-black/[0.03] px-4 text-black/50 cursor-not-allowed" />
            </div>

            <div className="mt-5!">
                <label className="text-sm font-medium">Phone</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ""))} pattern="^\+[1-9][0-9]{7,14}$" placeholder="+44xxxxxxxxxx"
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]" />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {message && <p className="text-sm text-green-700">{message}</p>}

            <button disabled={loading} className="w-full h-[54px] mt-4! rounded-full bg-[#683c51] text-white text-sm font-semibold disabled:opacity-50">
                {loading ? "SAVING..." : "SAVE CHANGES"}
            </button>
            </form>
        </div>
    </>
      
  );
}