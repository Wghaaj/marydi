"use client";

import TwoFactorSettings from "./two-factor-settings";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function SecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }

    setLoading(true);

    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });

    if (error) {
      setError(error.message || "Unable to change password.");
      setLoading(false);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("Password changed successfully.");
    setLoading(false);
  }

  return (
    <div className="mx-12!">
      <Link href="/account" className="text-sm text-black/50 hover:text-[#683c51]">← BACK TO ACCOUNT</Link>

      <div className="mt-8!">
        <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">MY ACCOUNT</p>
        <h1 className="font-serif text-5xl mt-3!">Security</h1>
        <p className="text-sm text-black/50 mt-3!">Change your account password.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10! max-w-[600px] rounded-[24px] border border-black/10 p-6 ">
        <div>
          <label className="text-sm font-medium">Current password</label>
          <input required type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} autoComplete="current-password"
            className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        <div className="mt-5!">
          <label className="text-sm font-medium">New password</label>
          <input required type="password" minLength={12} value={newPassword} onChange={e => setNewPassword(e.target.value)} autoComplete="new-password"
            className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        <div className="mt-5!">
          <label className="text-sm font-medium">Confirm new password</label>
          <input required type="password" minLength={12} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password"
            className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        {error && <p className="text-sm text-red-600 mt-4!">{error}</p>}
        {message && <p className="text-sm text-green-700 mt-4!">{message}</p>}

        <button disabled={loading} className="h-[52px] mt-6! rounded-full bg-[#683c51] px-8 text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "CHANGING..." : "CHANGE PASSWORD"}
        </button>
      </form>
      <TwoFactorSettings />
    </div>
  );
}