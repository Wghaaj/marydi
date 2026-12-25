"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/app/lib/auth-client";

export default function TwoFactorSettings() {
  const { data: session } = authClient.useSession();
  const [setup, setSetup] = useState<{ key: string; codes: string[] }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const enabled = session?.user.twoFactorEnabled === true;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password") ?? "");
    setBusy(true);
    setMessage("");
    try {
      if (setup) {
        const result = await authClient.twoFactor.verifyTotp({ code: String(fields.get("code")).trim() });
        if (result.error) return setMessage("Check your authenticator code and try again.");
        setSetup(undefined);
        form.reset();
        const revoked = await authClient.revokeOtherSessions();
        setMessage(revoked.error ? "Verification succeeded. Please sign out other devices." : "Two-step verification is on. Other sessions have been signed out.");
      } else if (enabled) {
        const result = await authClient.twoFactor.generateBackupCodes({ password });
        if (result.error) return setMessage("Unable to replace recovery codes. Check your password.");
        form.reset();
        setCodes(result.data.backupCodes);
      } else {
        const result = await authClient.twoFactor.enable({ password });
        if (result.error || result.data.method !== "totp") return setMessage("Unable to start setup. Check your password.");
        const key = new URL(result.data.totpURI).searchParams.get("secret");
        if (!key) throw new Error("Missing setup key");
        form.reset();
        setSetup({ key, codes: result.data.backupCodes });
      }
    } catch {
      setMessage("Please reload to check your security settings before trying again.");
    } finally {
      setBusy(false);
    }
  }

  const [codes, setCodes] = useState<string[]>();
  if (!session) return null;
  const recovery = setup?.codes ?? codes;
  return (
    <section className="max-w-[600px] mt-8! rounded-[24px] border border-black/10 p-6">
      <h2 className="font-serif text-3xl">Two-step verification</h2>
      <p className="my-3!">{enabled ? "Enabled. Replacing recovery codes invalidates your previous set." : "Add an authenticator app to protect your account when you sign in."}</p>
      {setup && <>
        <p>In your authenticator app, add a time-based account named MaRyDi and enter this setup key.</p>
        <code className="block break-all my-3! select-all">{setup.key}</code>
      </>}
      {recovery && <div className="my-4!">
        <p>Save these one-use recovery codes in a password manager. Keep them and your setup key private.</p>
        <pre className="my-4! select-all">{recovery.join("\n")}</pre>
        {codes && <button onClick={() => setCodes(undefined)} className="underline">Hide codes</button>}
      </div>}
      {!codes && <form key={setup ? "verify" : "password"} onSubmit={submit}>
        {setup && <label className="block my-4!"><input type="checkbox" required /> I saved my recovery codes</label>}
        <label>{setup ? "Six-digit authenticator code" : "Current password"}
          <input required type={setup ? "text" : "password"} name={setup ? "code" : "password"}
            autoComplete={setup ? "one-time-code" : "current-password"}
            inputMode={setup ? "numeric" : undefined} pattern={setup ? "[0-9]{6}" : undefined}
            className="w-full mt-2! rounded-2xl border border-black/15 px-4! py-3!" />
        </label>
        <button disabled={busy} className="my-4! rounded-full bg-[#683c51] px-6! py-3! text-white">
          {setup ? "Verify and enable" : enabled ? "Replace recovery codes" : "Set up authenticator"}
        </button>
      </form>}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
