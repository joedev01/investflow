"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import RecentTransactions from "@/components/RecentTransactions";
import NotificationBadge from "@/components/NotificationBadge";

import {
  TrendingUp,
  LayoutDashboard,
  Wallet,
  ChartNoAxesCombined,
  ArrowLeftRight,
  Bell,
  Settings,
  User,
  Menu,
  X,
  ArrowUpRight,
  CircleDollarSign,
  ReceiptText,
  ShieldCheck,
  Clock,
  ChevronRight,
  LogOut,
  LoaderCircle,
} from "lucide-react";

export default function UserDashboard({ user }) {
  // Control the mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Control logout loading state
const [loggingOut, setLoggingOut] = useState(false);

// Store wallet information from Supabase
const [wallet, setWallet] = useState(null);

// Track wallet loading
const [walletLoading, setWalletLoading] = useState(true);

// Store wallet errors
const [walletError, setWalletError] = useState("");

// Investment states
const [investments, setInvestments] = useState([]);
const [investmentsLoading, setInvestmentsLoading] =
  useState(true);
const [investmentsError, setInvestmentsError] =
  useState("");

// Retrieve wallet information when the dashboard opens
useEffect(() => {
  const controller = new AbortController();

  async function fetchWallet() {
    try {
      setWalletLoading(true);
      setWalletError("");

      // Request information from our Wallet API
      const response = await fetch("/api/wallet", {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      // Convert the response to JavaScript data
      const result = await response.json();

      // Check whether the request was successful
      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load wallet."
        );
      }

      // Save wallet information in state
      setWallet(result.wallet);

    } catch (error) {
      if (error.name !== "AbortError") {
        setWalletError(error.message);
      }

    } finally {
      if (!controller.signal.aborted) {
        setWalletLoading(false);
      }
    }
  }

  fetchWallet();

  return () => controller.abort();

}, [user.id]);

// Retrieve user investments
useEffect(() => {
  const controller = new AbortController();

  async function fetchInvestments() {
    setInvestmentsLoading(true);
    setInvestmentsError("");

    try {
      const response = await fetch(
        "/api/investments",
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      const result = await response.json();

      if (
        !response.ok ||
        !result.success ||
        !Array.isArray(result.investments)
      ) {
        throw new Error(
          result.message ||
            "Unable to retrieve investments."
        );
      }

      // Store investment records
      setInvestments(result.investments);

    } catch (error) {
      if (error.name !== "AbortError") {
        setInvestmentsError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setInvestmentsLoading(false);
      }
    }
  }

  fetchInvestments();

  return () => controller.abort();

}, [user.id]);

// Format the wallet balance in Nigerian naira
const formattedBalance = walletLoading
  ? "Loading..."
  : walletError || !wallet
    ? "Unavailable"
    : new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number(wallet.balance));

      // Calculate total investment amount
const totalInvested = investments.reduce(
  (total, investment) =>
    total + Number(investment.amount),
  0
);

// Count active investments
const activeInvestments = investments.filter(
  (investment) => investment.status === "active"
).length;

// Format total invested amount
const formattedTotalInvested = investmentsLoading
  ? "Loading..."
  : investmentsError
    ? "Unavailable"
    : new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
      }).format(totalInvested);

// Format active investments count
const formattedActiveInvestments = investmentsLoading
  ? "Loading..."
  : investmentsError
    ? "Unavailable"
    : String(activeInvestments);

// Handle logout
async function handleLogout() {
  setLoggingOut(true);

  try {
    // Send a request to our Logout API
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    const result = await response.json();

    // Check whether logout was successful
    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Logout failed."
      );
    }

    // Redirect the user to the login page
    window.location.replace("/login");

  } catch (error) {
    alert(error.message);
    setLoggingOut(false);
  }
}

  // Retrieve the user's first name
  const firstName =
    user.fullName?.trim().split(" ")[0] || "Investor";

  // Sidebar navigation
  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
    },
    {
      name: "Investment Plans",
      icon: TrendingUp,
      href: "/plans",
    },
    {
      name: "My Investments",
      icon: ChartNoAxesCombined,
      href: "/my-investments",
    },
    {
      name: "Wallet",
      icon: Wallet,
      href: "/wallet",
    },
    {
      name: "Transactions",
      icon: ArrowLeftRight,
      href: "/transactions",
    },
    {
      name: "Notifications",
      icon: Bell,
      href: "/notifications",
    },
    {
      name: "Profile",
      icon: User,
      href: "#profile",
    },
    {
      name: "Settings",
      icon: Settings,
      href: "/settings",
    },
  ];

  // Temporary statistics until we create the database tables
  const statistics = [
    {
      title: "Wallet Balance",
      value: formattedBalance,
      icon: Wallet,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Total Invested",
      value: formattedTotalInvested,
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Investments",
      value: formattedActiveInvestments,
      icon: ChartNoAxesCombined,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Returns",
      value: "₦0.00",
      icon: CircleDollarSign,
      color: "bg-amber-100 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-emerald-900 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* Sidebar logo */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-7">

          <Link
            href="/"
            className="flex items-center gap-3 text-2xl font-bold"
          >
            <TrendingUp size={30} />
            InvestFlow
          </Link>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X size={24} />
          </button>

        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-4 py-8">

          <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-emerald-300">
            MAIN MENU
          </p>

          <div className="space-y-2">

            {menuItems.map((item) => {
              const Icon = item.icon;

              // Disable pages we haven't created yet
              if (!item.href) {
                return (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-emerald-200/60"
                  >
                    <Icon size={20} />

                    <span className="flex-1 text-sm">
                      {item.name}
                    </span>

                    <span className="text-[10px]">
                      Soon
                    </span>
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium transition ${
                    item.name === "Dashboard"
                      ? "bg-emerald-700 text-white"
                      : "text-emerald-100 hover:bg-white/10"
                  }`}
                >
                  <Icon size={20} />
                  {item.name}
                  {item.name === "Notifications" && (
  <NotificationBadge />
)}
                </Link>
                
              );
            })}

          </div>

        </nav>

        {/* Sidebar account information */}
<div className="border-t border-white/10 p-5">

  <div className="flex items-center gap-3">

    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold">
      {firstName.charAt(0).toUpperCase()}
    </div>

    <div className="min-w-0">

      <p className="truncate text-sm font-semibold">
        {user.fullName}
      </p>

      <p className="text-xs text-emerald-300">
        Personal Account
      </p>

    </div>

  </div>

  {/* Logout button */}
  <button
    type="button"
    onClick={handleLogout}
    disabled={loggingOut}
    className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-600 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-60"
  >

    {loggingOut ? (
      <>
        <LoaderCircle
          size={20}
          className="animate-spin"
        />
        Logging out...
      </>
    ) : (
      <>
        <LogOut size={20} />
        Logout
      </>
    )}

  </button>

</div>

      </aside>

      {/* MAIN DASHBOARD */}
      <div className="min-h-screen lg:ml-64">

        {/* TOP NAVIGATION */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

          <div className="flex items-center gap-4">

            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={25} />
            </button>

            <div>
              <h1 className="text-xl font-bold">
                Dashboard
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your InvestFlow account
              </p>
            </div>

          </div>

          <div className="flex items-center gap-4">

            <Bell size={22} className="text-slate-400" />

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              {firstName.charAt(0).toUpperCase()}
            </div>

          </div>

        </header>

        {/* DASHBOARD CONTENT */}
        <main className="space-y-8 p-5 sm:p-8">

          {/* WELCOME CARD */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 to-emerald-500 p-7 text-white sm:p-10">

            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />

            <div className="absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative z-10">

              <p className="text-sm font-medium tracking-wide text-emerald-100">
                YOUR FINANCIAL OVERVIEW
              </p>

              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Welcome back, {firstName}!
              </h2>

              <p className="mt-4 max-w-xl leading-relaxed text-emerald-50">
                Manage your account, explore investment
                plans and track your virtual portfolio
                from one convenient dashboard.
              </p>

              <Link
                href="/plans"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                Explore Investment Plans
                <ArrowUpRight size={18} />
              </Link>

            </div>

          </section>

          {/* STATISTICS SECTION */}
          <section>

            <div className="mb-5">
              <h2 className="text-xl font-bold">
                Account Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Demo balances — wallet and investment
                services are not connected yet.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {statistics.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >

                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={24} />
                    </div>

                    <p className="mt-5 text-sm text-slate-500">
                      {item.title}
                    </p>

                    <h3 className="mt-2 text-2xl font-bold">
                      {item.value}
                    </h3>

                    <p className="mt-3 text-xs text-slate-400">
                      Placeholder balance
                    </p>

                  </div>
                );
              })}

            </div>

          </section>

          {/* TRANSACTIONS AND QUICK ACTIONS */}
          <section className="grid gap-6 xl:grid-cols-3">

            {/* Recent transactions */}
            <div className="xl:col-span-2">
  <RecentTransactions />
</div>

            {/* Quick actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-xl font-bold">
                Quick Actions
              </h2>

              <div className="mt-6 space-y-4">

                <Link
                  href="/plans"
                  className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-700 transition hover:bg-emerald-100"
                >
                  <TrendingUp size={22} />

                  <span className="flex-1 text-sm font-semibold">
                    Explore Plans
                  </span>

                  <ChevronRight size={18} />
                </Link>

                <Link
  href="/wallet/deposit"
  className="flex w-full items-center justify-between rounded-xl bg-emerald-50 px-4 py-4 text-emerald-700 transition hover:bg-emerald-100"
>
  <div className="flex items-center gap-3">
    <Wallet size={20} />
    <span className="font-medium">Deposit Funds</span>
  </div>

  <ChevronRight size={18} />
</Link>

                <Link
  href="/wallet/withdraw"
  className="flex items-center gap-3 rounded-xl bg-orange-50 p-4 text-orange-700 transition hover:bg-orange-100"
>
  <ArrowUpRight size={22} />

  <span className="flex-1 text-sm font-semibold">
    Withdraw Funds
  </span>

  <ChevronRight size={18} />
</Link>

              </div>

            </div>

          </section>

          {/* ACCOUNT INFORMATION */}
          <section
            id="profile"
            className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-emerald-100 p-3">
                <ShieldCheck
                  size={25}
                  className="text-emerald-600"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Account Information
                </h2>

                <p className="text-sm text-slate-500">
                  Your profile retrieved from Supabase
                </p>
              </div>

            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2">

              <div>
                <p className="text-sm text-slate-500">
                  Full Name
                </p>

                <p className="mt-1 font-semibold">
                  {user.fullName}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Email Address
                </p>

                <p className="mt-1 break-all font-semibold">
                  {user.email}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Account Type
                </p>

                <p className="mt-1 font-semibold capitalize text-emerald-600">
                  {user.role}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Member Since
                </p>

                <p className="mt-1 font-semibold">
                  {new Date(user.createdAt).toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    }
                  )}
                </p>
              </div>

            </div>

          </section>

          {/* FOOTER */}
          <footer className="py-4 text-center text-sm text-slate-400">
            InvestFlow — Demonstration Investment Platform
          </footer>

        </main>

      </div>

    </div>
  );
}