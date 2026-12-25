"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const tokenError = params.get("error");

    if (!token || tokenError) {
      setError("This password reset link is invalid or has expired.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }

    setLoading(true);

    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });

    if (error) {
      setError(error.message || "Unable to reset password.");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="w-full max-w-[500px] text-center mx-12!">
        <h1 className="font-serif text-4xl">Password Changed</h1>
        <p className="text-sm text-black/50 mt-3!">Your password has been reset successfully.</p>
        <Link href="/login" className="inline-block mt-6! rounded-full bg-[#683c51] px-8 py-4 text-sm font-semibold text-white">LOG IN</Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[500px] mx-12!">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">ACCOUNT RECOVERY</p>
      <h1 className="font-serif text-5xl mt-3!">New Password</h1>
      <p className="text-sm text-black/50 mt-3!">Choose a new password for your account.</p>

      <form onSubmit={handleSubmit} className="mt-8!">
        <label className="text-sm font-medium">New password</label>
        <input required type="password" minLength={12} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password"
          className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />

        <div className="mt-5!">
          <label className="text-sm font-medium">Confirm new password</label>
          <input required type="password" minLength={12} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password"
            className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
        </div>

        {error && <p className="text-sm text-red-600 mt-4!">{error}</p>}

        <button disabled={loading} className="w-full h-[52px] mt-6! rounded-full bg-[#683c51] text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "RESETTING..." : "RESET PASSWORD"}
        </button>
      </form>
    </div>
  );
}