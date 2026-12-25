"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/app/lib/auth-client";

export default function VerifyLogin() {
  const [backup, setBackup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).trim();
    setBusy(true);
    setError("");
    try {
      const result = backup
        ? await authClient.twoFactor.verifyBackupCode({ code })
        : await authClient.twoFactor.verifyTotp({ code });
      if (result.error) {
        setError("Check the code and try again. If your sign-in has expired, start again.");
        return;
      }
      window.location.replace("/account");
    } catch {
      setError("Unable to verify your code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-[480px] px-5 py-16 text-[#302823]">
      <h1 className="font-serif text-4xl">Verify your sign-in</h1>
      <form onSubmit={verify} className="mt-6!">
        <label htmlFor="code">{backup ? "Enter one unused recovery code" : "Enter the six digits from your authenticator app"}</label>
        <input key={String(backup)} id="code" name="code" required autoComplete="one-time-code"
          inputMode={backup ? "text" : "numeric"} pattern={backup ? undefined : "[0-9]{6}"}
          className="w-full my-4! rounded-2xl border px-4! py-3!" />
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="rounded-full bg-[#683c51] text-white px-6! py-3!">Verify</button>
      </form>
      <button className="block my-6! underline" disabled={busy} onClick={() => { setBackup(!backup); setError(""); }}>
        {backup ? "Use my authenticator app" : "Use a recovery code"}
      </button>
      <Link href="/login">Back to login</Link>
    </main>
  );
}
