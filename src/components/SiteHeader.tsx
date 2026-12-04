"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Menu, MessageSquareQuote, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/confessions", label: "Confessions" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-lg focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-800 text-white shadow-sm transition-transform group-hover:scale-105">
            <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="font-editorial block text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
              College Confessions
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-zinc-600 uppercase">
              Campus Voices &amp; Events
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const isAdmin = item.href === "/admin";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-800 text-white shadow-sm"
                    : isAdmin
                      ? "text-zinc-700 hover:bg-stone-200/70 hover:text-zinc-900"
                      : "text-zinc-700 hover:bg-stone-200/70 hover:text-zinc-900"
                }`}
              >
                {isAdmin && <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                {item.href === "/events" && (
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                )}
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/confessions#submit"
            className="ml-2 inline-flex items-center rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-800"
          >
            Share Confession
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6DFD3] bg-white text-zinc-800 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E6DFD3] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-indigo-800 text-white"
                      : "text-zinc-800 hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/confessions#submit"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-lg bg-orange-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-orange-800"
            >
              Submit a Confession
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
