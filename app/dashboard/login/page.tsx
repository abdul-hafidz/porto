"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <main className="grid min-h-svh place-items-center bg-[radial-gradient(circle_at_50%_0%,rgb(255_138_61/0.14),transparent_55%)] px-4">
      <form
        className="w-full max-w-sm space-y-5 rounded-3xl border border-line bg-surface-1 p-8 shadow-2xl"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true); setError("");
          const fd = Object.fromEntries(new FormData(e.currentTarget));
          const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fd) });
          const data = await res.json().catch(() => ({}));
          setBusy(false);
          if (!res.ok) return setError(data?.error?.message ?? "Login gagal");
          router.replace("/dashboard");
          router.refresh();
        }}
      >
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[image:var(--grad-ember)] text-[#170c05]"><Lock className="size-5" /></span>
          <h1 className="mt-4 font-display text-2xl font-bold">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-fg-3">Masuk untuk mengelola portofolio.</p>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm text-fg-2">Email</span>
          <input name="email" type="email" required autoComplete="username"
            className="w-full rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-ember" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm text-fg-2">Password</span>
          <input name="password" type="password" required autoComplete="current-password"
            className="w-full rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-ember" />
        </label>
        {error && <p role="alert" className="text-sm text-crimson">{error}</p>}
        <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember py-2.5 text-sm font-semibold text-[#170c05] disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />} Masuk
        </button>
      </form>
    </main>
  );
}
