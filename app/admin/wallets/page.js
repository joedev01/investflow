"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Wallet,
  Users,
  Search,
  RefreshCw,
  ShieldCheck,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

export default function AdminWalletsPage() {
  // Store wallet records
  const [wallets, setWallets] = useState([]);

  // Store wallet statistics
  const [statistics, setStatistics] = useState(null);

  // Control loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Control search and filters
  const [search, setSearch] = useState("");
  const [walletFilter, setWalletFilter] = useState("all");

  // Control refresh requests
  const [refreshKey, setRefreshKey] = useState(0);

  // Retrieve wallets from the Admin Wallet API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchWallets() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/admin/wallets",
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve wallets."
          );
        }

        setWallets(result.wallets);
        setStatistics(result.statistics);

      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWallets();

    return () => controller.abort();

  }, [refreshKey]);

  // Format wallet balances
  function formatMoney(amount, currency = "NGN") {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  }

  // Format wallet dates
  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
  }

  // Search and filter wallets
  const filteredWallets = wallets.filter((wallet) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      wallet.user?.full_name,
      wallet.user?.role,
      wallet.id,
      wallet.currency,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    );

    const matchesFilter =
      walletFilter === "all" ||
      (walletFilter === "funded" &&
        Number(wallet.balance) > 0) ||
      (walletFilter === "empty" &&
        Number(wallet.balance) === 0);

    return matchesSearch && matchesFilter;
  });

  // Display statistics safely
  function displayStatistic(value, money = false) {
    if (loading) return "Loading...";
    if (error || value == null) return "Unavailable";

    return money ? formatMoney(value) : String(value);
  }

  // Wallet statistics cards
  const cards = [
    {
      title: "Total Wallet Balance",
      value: displayStatistic(
        statistics?.totalBalance,
        true
      ),
      icon: Wallet,
      color: "bg-emerald-100 text-emerald-600",
      description: "Combined virtual NGN balances",
    },
    {
      title: "Total Wallets",
      value: displayStatistic(statistics?.totalWallets),
      icon: Users,
      color: "bg-blue-100 text-blue-600",
      description: "All registered wallets",
    },
    {
      title: "Funded Wallets",
      value: displayStatistic(statistics?.fundedWallets),
      icon: CircleCheck,
      color: "bg-purple-100 text-purple-600",
      description: "Wallets with available funds",
    },
    {
      title: "Empty Wallets",
      value: displayStatistic(statistics?.emptyWallets),
      icon: Wallet,
      color: "bg-orange-100 text-orange-600",
      description: "Wallets with zero balance",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-8">

          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Wallet Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor all InvestFlow user wallets and balances.
            </p>
          </div>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>
      </header>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {/* Wallet statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={24} />
                </div>

                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">
                  {card.value}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  {card.description}
                </p>
              </div>
            );
          })}

        </section>

        {/* Wallet overview banner */}
        <section className="mt-8 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 p-6 text-white md:p-8">

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div>
              <p className="text-sm font-medium text-emerald-100">
                Platform Wallet Overview
              </p>

              <h2 className="mt-3 break-words text-3xl font-bold md:text-4xl">
                {displayStatistic(
                  statistics?.totalBalance,
                  true
                )}
              </h2>

              <p className="mt-3 text-sm text-emerald-50">
                Total virtual NGN funds held in platform wallets.
              </p>
            </div>

            <div className="rounded-2xl bg-white/20 p-5">
              <Wallet size={42} />
            </div>

          </div>

        </section>

        {/* Wallet records section */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900">
              All User Wallets
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View registered wallet owners and available balances.
            </p>
          </div>

          {/* Search and filter */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                aria-label="Search wallets"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by name or wallet ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>

            <select
              aria-label="Filter wallets"
              value={walletFilter}
              onChange={(event) =>
                setWalletFilter(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="all">All Wallets</option>
              <option value="funded">Funded Wallets</option>
              <option value="empty">Empty Wallets</option>
            </select>

          </div>

          {/* Loading state */}
          {loading ? (

            <div className="flex flex-col items-center gap-3 py-20">
              <LoaderCircle
                size={35}
                className="animate-spin text-emerald-600"
              />

              <p className="text-sm text-slate-500">
                Loading wallets...
              </p>
            </div>

          ) : error ? (

            /* Error state */
            <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">

              <CircleAlert
                size={38}
                className="text-red-500"
              />

              <h3 className="font-semibold text-slate-900">
                Unable to load wallets
              </h3>

              <p className="text-sm text-red-600">
                {error}
              </p>

              <button
                onClick={() =>
                  setRefreshKey((previous) => previous + 1)
                }
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>

            </div>

          ) : filteredWallets.length === 0 ? (

            /* Empty state */
            <div className="flex flex-col items-center gap-3 py-16 text-center">

              <Wallet
                size={42}
                className="text-slate-400"
              />

              <h3 className="font-semibold text-slate-900">
                No wallets found
              </h3>

              <p className="text-sm text-slate-500">
                Try changing your search or filter.
              </p>

            </div>

          ) : (

            /* Wallet table */
            <div className="overflow-x-auto">

              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-6 py-4">Wallet Owner</th>
                    <th className="px-6 py-4">Balance</th>
                    <th className="px-6 py-4">Currency</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4">Last Updated</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredWallets.map((wallet) => (

                    <tr
                      key={wallet.id}
                      className="transition hover:bg-slate-50"
                    >

                      {/* Wallet owner */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">

                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                              wallet.user?.role === "admin"
                                ? "bg-blue-100 text-blue-600"
                                : "bg-emerald-100 text-emerald-600"
                            }`}
                          >
                            {wallet.user?.role === "admin" ? (
                              <ShieldCheck size={22} />
                            ) : (
                              <UserRound size={22} />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {wallet.user?.full_name ||
                                "Unknown user"}
                            </p>

                            <p className="mt-1 text-xs capitalize text-slate-500">
                              {wallet.user?.role || "Unknown role"}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Wallet balance */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <p
                          className={`text-sm font-bold ${
                            Number(wallet.balance) > 0
                              ? "text-emerald-600"
                              : "text-slate-500"
                          }`}
                        >
                          {formatMoney(
                            wallet.balance,
                            wallet.currency
                          )}
                        </p>
                      </td>

                      {/* Currency */}
                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          {wallet.currency}
                        </span>
                      </td>

                      {/* Wallet status */}
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            Number(wallet.balance) > 0
                              ? "bg-emerald-100 text-emerald-700"
                              : Number(wallet.balance) === 0
                                ? "bg-orange-100 text-orange-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {Number(wallet.balance) > 0
                            ? "Funded"
                            : Number(wallet.balance) === 0
                              ? "Empty"
                              : "Negative balance"}
                        </span>
                      </td>

                      {/* Created date */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                        {formatDate(wallet.created_at)}
                      </td>

                      {/* Updated date */}
<td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
  {formatDate(wallet.updated_at)}
</td>

{/* View wallet details */}
<td className="whitespace-nowrap px-6 py-5">
  <Link
    href={`/admin/wallets/${wallet.id}`}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-200"
  >
    View Details
    <ArrowUpRight size={16} />
  </Link>
</td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

          {/* Table footer */}
          {!loading && !error && (
            <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-500">
              Showing {filteredWallets.length} of{" "}
              {wallets.length} wallets
            </div>
          )}

        </section>

        {/* Transactions navigation */}
        <div className="mt-6">
          <Link
            href="/admin/transactions"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            View All Transactions
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {/* Security notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">

          <ShieldCheck
            size={24}
            className="shrink-0 text-emerald-600"
          />

          <div>
            <h3 className="font-semibold text-emerald-900">
              Secure Wallet Monitoring
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-emerald-800">
              This page displays virtual wallet balances.
              Administrators cannot manually modify wallet
              balances from this page.
            </p>
          </div>

        </div>

      </div>

    </main>
  );
}