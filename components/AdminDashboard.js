"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import NotificationBadge from "@/components/NotificationBadge";

import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  TrendingUp,
  Wallet,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Bell,
  Settings,
  Menu,
  X,
  LogOut,
  LoaderCircle,
  Globe,
  ChevronRight,
  CircleDollarSign,
  Clock,
} from "lucide-react";

export default function AdminDashboard({
  user,
  profiles,
  totalUsers,
}) {
  // Control mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Control logout loading state
  const [loggingOut, setLoggingOut] = useState(false);

  // Store admin investment statistics
const [investmentStats, setInvestmentStats] =
  useState(null);

// Track investment statistics loading
const [investmentStatsLoading, setInvestmentStatsLoading] =
  useState(true);

// Track investment statistics errors
const [investmentStatsError, setInvestmentStatsError] =
  useState("");

  // Store admin transaction statistics
const [transactionStats, setTransactionStats] =
  useState(null);

// Store the five most recent transactions
const [recentTransactions, setRecentTransactions] =
  useState([]);

// Track transaction loading
const [transactionLoading, setTransactionLoading] =
  useState(true);

// Track transaction errors
const [transactionError, setTransactionError] =
  useState("");

  // Retrieve admin transaction data from Supabase
useEffect(() => {
  const controller = new AbortController();

  async function fetchTransactionData() {
    setTransactionLoading(true);
    setTransactionError("");

    try {
      // Request data from the Admin Transactions API
      const response = await fetch(
        "/api/admin/transactions",
        {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        }
      );

      const result = await response.json();

      // Check whether the request was successful
      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load transactions."
        );
      }

      // Store transaction statistics
      setTransactionStats(result.statistics);

      // Store the five most recent transactions
      setRecentTransactions(
        result.transactions.slice(0, 5)
      );

    } catch (error) {
      if (error.name !== "AbortError") {
        setTransactionError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setTransactionLoading(false);
      }
    }
  }

  fetchTransactionData();

  // Cancel the request when leaving the page
  return () => controller.abort();

}, []);
  
  // Retrieve admin investment statistics from Supabase
useEffect(() => {
  const controller = new AbortController();

  async function fetchInvestmentStats() {
    setInvestmentStatsLoading(true);
    setInvestmentStatsError("");

    try {
      // Request data from our Admin Investments API
      const response = await fetch(
        "/api/admin/investments",
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      // Convert response to JavaScript data
      const result = await response.json();

      // Check whether the request was successful
      if (
        !response.ok ||
        !result.success ||
        !result.statistics
      ) {
        throw new Error(
          result.message ||
            "Unable to retrieve investment statistics."
        );
      }

      // Store the investment statistics
      setInvestmentStats(result.statistics);

    } catch (error) {
      if (error.name !== "AbortError") {
        setInvestmentStatsError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setInvestmentStatsLoading(false);
      }
    }
  }

  fetchInvestmentStats();

  return () => controller.abort();

}, [user.id]);

  // Retrieve administrator's first name
  const firstName =
    user.fullName?.trim().split(" ")[0] || "Administrator";

  // Sidebar navigation
  const navigation = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin/dashboard",
      active: true,
    },
   {
  name: "Manage Users",
  icon: Users,
  href: "/admin/users",
    },
    {
      name: "Investment Plans",
      icon: TrendingUp,
      href: "/admin/plans",
    },
    {
  name: "Investments",
  icon: ChartNoAxesCombined,
  href: "/admin/investments",
},
    {
      name: "Wallets",
      icon: Wallet,
      href: "/admin/wallets",
    },
    {
      name: "Transactions",
      icon: ArrowLeftRight,
      href: "/admin/transactions",
    },
    {
      name: "Notifications",
      icon: Bell,
      href: "/admin/notifications",
    },
    {
      name: "Settings",
      icon: Settings,
      href: "/admin/settings",
    },
  ];

  // Dashboard statistics
  const statistics = [
    {
      title: "Registered Users",
      value: totalUsers,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
      description: "Total registered profiles",
    },
    {
  title: "Total Deposits",
  value: transactionLoading
    ? "Loading..."
    : transactionError || !transactionStats
      ? "Unavailable"
      : new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: "NGN",
        }).format(transactionStats.totalDeposits),
  icon: Wallet,
  color: "bg-emerald-100 text-emerald-600",
  description: "Total completed virtual deposits",
},
    {
  title: "Total Invested",
  value: investmentStatsLoading
    ? "Loading..."
    : investmentStatsError || !investmentStats
      ? "Unavailable"
      : new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: "NGN",
        }).format(investmentStats.totalInvested),

  icon: CircleDollarSign,
  color: "bg-purple-100 text-purple-600",
  description: "Total amount invested by users",
},
{
  title: "Active Investments",
  value: investmentStatsLoading
    ? "Loading..."
    : investmentStatsError || !investmentStats
      ? "Unavailable"
      : String(investmentStats.activeInvestments),

  icon: TrendingUp,
  color: "bg-orange-100 text-orange-600",
  description: "Currently active investments",
},
  ];

  // Handle administrator logout
  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Logout failed."
        );
      }

      window.location.replace("/login");
    } catch (error) {
      alert(error.message);
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* ADMIN SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-900 text-white transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        } lg:translate-x-0`}
      >

        {/* Sidebar logo */}
        <div className="flex items-center justify-between border-b border-white/10 p-6">

          <Link href="/" className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-500 p-2.5">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                InvestFlow
              </h1>

              <p className="text-xs text-emerald-300">
                Admin Portal
              </p>
            </div>

          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={24} />
          </button>

        </div>

        {/* Sidebar navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">

          <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-slate-400">
            ADMINISTRATION
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            if (!item.href) {
              return (
                <button
                  key={item.name}
                  disabled
                  className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-400 opacity-70"
                >
                  <Icon size={20} />

                  <span className="flex-1 text-sm">
                    {item.name}
                  </span>

                  <Clock size={14} />
                </button>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                  item.active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={20} />

                <span className="flex-1 text-sm font-medium">
                  {item.name}
                </span>

                {item.name === "Notifications" && (
  <NotificationBadge />
)}

                <ChevronRight size={16} />
              </Link>
            );
          })}

        </nav>

        {/* Administrator account information */}
        <div className="border-t border-white/10 p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.fullName}
              </p>

              <p className="text-xs text-emerald-300">
                Administrator
              </p>
            </div>

          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-600 transition hover:bg-red-200 disabled:opacity-60"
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
      <div className="lg:ml-72">

        {/* Dashboard header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-8">

          <div className="flex items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={25} />
            </button>

            <div>
              <h2 className="text-lg font-bold sm:text-xl">
                Admin Dashboard
              </h2>

              <p className="hidden text-sm text-slate-500 sm:block">
                Manage your InvestFlow platform
              </p>
            </div>

          </div>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
          >
            <Globe size={18} />

            <span className="hidden sm:inline">
              View Website
            </span>
          </Link>

        </header>

        {/* Dashboard content */}
        <main className="space-y-8 p-4 sm:p-8">

          {/* Welcome section */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 to-emerald-500 p-6 text-white sm:p-10">

            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-xs font-semibold">
                <ShieldCheck size={16} />
                ADMIN CONTROL CENTER
              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Welcome, {firstName}!
              </h1>

              <p className="mt-3 max-w-xl text-emerald-50">
                Monitor registered users, manage investment
                operations and oversee your InvestFlow platform.
              </p>

            </div>

          </section>

          {/* Statistics cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >

                  <div
                    className={`mb-5 inline-flex rounded-xl p-3 ${stat.color}`}
                  >
                    <Icon size={24} />
                  </div>

                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {stat.description}
                  </p>

                </div>
              );
            })}

          </section>

          {/* Recently registered users */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center justify-between border-b border-slate-200 p-5 sm:p-6">

              <div>
                <h2 className="text-lg font-bold">
                  Recently Registered Users
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Latest account records from Supabase
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Users size={24} />
              </div>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[600px] text-left">

                <thead className="bg-slate-50 text-sm text-slate-500">

                  <tr>
                    <th className="px-6 py-4">
                      Full Name
                    </th>

                    <th className="px-6 py-4">
                      Account Role
                    </th>

                    <th className="px-6 py-4">
                      Date Registered
                    </th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {profiles.map((profile) => (
                    <tr
                      key={profile.id}
                      className="transition hover:bg-slate-50"
                    >

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                            {profile.full_name
                              ?.charAt(0)
                              .toUpperCase() || "U"}
                          </div>

                          <span className="text-sm font-semibold">
                            {profile.full_name}
                          </span>

                        </div>

                      </td>

                      <td className="px-6 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            profile.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {profile.role}
                        </span>

                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {profile.created_at
                          ? new Date(
                              profile.created_at
                            ).toLocaleDateString("en-GB", {
                              timeZone: "UTC",
                            })
                          : "—"}
                      </td>

                    </tr>
                  ))}

                  {profiles.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="p-10 text-center text-slate-500"
                      >
                        No registered profiles found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </section>

          {/* Recent transactions placeholder */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold">
              Recent Transactions
            </h2>

            {/* Display recent transactions */}
{transactionLoading ? (

  <div className="py-12 text-center text-slate-500">
    Loading transactions...
  </div>

) : transactionError ? (

  <div className="py-12 text-center text-red-500">
    {transactionError}
  </div>

) : recentTransactions.length === 0 ? (

  <div className="py-12 text-center text-slate-500">
    No transactions found.
  </div>

) : (

  <div className="mt-5 divide-y divide-slate-100">

    {recentTransactions.map((transaction) => (

      <div
        key={transaction.id}
        className="flex flex-wrap items-center justify-between gap-4 py-4"
      >

        {/* Transaction information */}
        <div className="flex items-center gap-3">

          {/* Transaction icon */}
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              transaction.type === "deposit"
                ? "bg-emerald-100 text-emerald-600"
                : transaction.type === "withdrawal"
                  ? "bg-orange-100 text-orange-600"
                  : "bg-blue-100 text-blue-600"
            }`}
          >
            <ArrowLeftRight size={21} />
          </div>

          {/* User name and transaction type */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {transaction.user?.full_name || "Unknown user"}
            </h3>

            <p className="mt-1 text-xs capitalize text-slate-500">
              {transaction.type}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {new Date(transaction.created_at).toLocaleDateString(
                "en-GB",
                {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Africa/Lagos",
                }
              )}
            </p>
          </div>

        </div>

        {/* Transaction amount and status */}
        <div className="text-right">

          <p
            className={`text-sm font-bold ${
              transaction.type === "deposit"
                ? "text-emerald-600"
                : "text-slate-900"
            }`}
          >
            {transaction.type === "deposit"
              ? "+"
              : ["withdrawal", "investment"].includes(
                  transaction.type
                )
                ? "-"
                : ""}

            {new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
            }).format(transaction.amount)}
          </p>

          <span
            className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium capitalize ${
              transaction.status === "completed"
                ? "bg-emerald-100 text-emerald-700"
                : transaction.status === "pending"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {transaction.status}
          </span>

        </div>

      </div>

    ))}

  </div>

)}

{/* View all transactions button */}
<Link
  href="/admin/transactions"
  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
>
  View All Transactions
  <ArrowLeftRight size={17} />
</Link>

          </section>

        </main>

      </div>

    </div>
  );
}