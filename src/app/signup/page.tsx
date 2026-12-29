"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Layers, Loader2, Lock, Mail, User } from "lucide-react";
import { StorefrontHeader } from "@/components/storefront/StorefrontHeader";
import { STOREFRONT_COPY } from "@/components/storefront/storefront-content";
import { useStorefrontLang } from "@/components/storefront/useStorefrontLang";

export default function SignupPage() {
  const router = useRouter();
  const { lang, toggleLang } = useStorefrontLang();
  const copy = STOREFRONT_COPY[lang];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/login");
        return;
      }

      router.push("/customer/dashboard");
      router.refresh();
    } catch {
      setError("Unable to create account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#FFF8EF] ${
        lang === "bn" ? "font-bengali" : "font-sans"
      }`}
    >
      <StorefrontHeader lang={lang} onToggleLang={toggleLang} copy={copy} />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 shadow-[0_10px_30px_-10px_rgba(7,60,34,0.12)]">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073c22] text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#073c22]">
                Create Account
              </h1>
              <p className="text-xs text-[#505B6B]">
                Sign up for your EezzyFashion customer account
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142C25]">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahim Uddin"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white py-2.5 pl-9 pr-3 text-sm text-[#142C25] outline-none focus:border-[#073c22] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142C25]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white py-2.5 pl-9 pr-3 text-sm text-[#142C25] outline-none focus:border-[#073c22] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142C25]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white py-2.5 pl-9 pr-3 text-sm text-[#142C25] outline-none focus:border-[#073c22] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142C25]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white py-2.5 pl-9 pr-3 text-sm text-[#142C25] outline-none focus:border-[#073c22] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#073c22] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#052c19] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#505B6B]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#073c22] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
