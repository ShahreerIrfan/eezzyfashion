import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

export default function StorefrontHomePage() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#F6F8FA] text-[#101624]">
      {/* Subtle top header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E1E6EB] bg-white shadow-xs">
            <Image
              src="/eezzyfashion/brand/eezzyfashion-mark.svg"
              alt="EezzyFashion"
              width={26}
              height={26}
              className="h-6.5 w-6.5 object-contain"
              priority
            />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#101624]">
              EezzyFashion
            </span>
            <span className="block text-[11px] font-medium text-[#505B6B]">
              Authentic Bangladeshi Fashion
            </span>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DDE3] bg-white px-4 py-2 text-xs font-semibold text-[#101624] shadow-xs transition hover:border-[#007E6D] hover:text-[#007E6D]"
        >
          <span>Dashboard</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Main Coming Soon hero */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C2E5DA] bg-[#E5F5F0] px-3.5 py-1 text-xs font-semibold tracking-wide text-[#007E6D]">
          <Sparkles className="h-3.5 w-3.5" />
          Storefront Coming Soon
        </span>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#101624] sm:text-5xl">
          EezzyFashion Online Store
          <span className="mt-2 block text-[#007E6D]">is Coming Soon</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#505B6B]">
          We are crafting our new online shopping experience for Sharee, Lungi, and
          exclusive seasonal collections. Stay tuned — we will be launching shortly.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[#007E6D] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006C5D]"
          >
            <span>Go to Team Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto w-full max-w-6xl px-6 py-6 text-center text-xs text-[#687485]">
        &copy; {new Date().getFullYear()} EezzyFashion. All rights reserved.
      </footer>
    </div>
  );
}
