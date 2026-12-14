"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  ShieldCheck,
  UserRound,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  Search,
  CircleCheck,
} from "lucide-react";

function WalletDetailsContent() {
  // Get the wallet ID from the browser URL
  const params = useParams();
  const walletId = params.id;

  // Store API data
  const [wallet, setWallet] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [transactions, setTransactions] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [transactionFilter, setTransactionFilter] =
    useState("all");

  // Refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch individual wallet details
  useEffect(() => {
    if (!walletId) return;

    const controller = new AbortController();

    async function fetchWalletDetails() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/admin/wallets/${walletId}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve wallet."
          );
        }

        setWallet(result.wallet);
        setStatistics(result.statistics);
        setTransactions(result.transactions);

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

    fetchWalletDetails();

    return () => controller.abort();

  }, [walletId, refreshKey]);

  // Format currency
  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: wallet?.currency || "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  }

  // Format dates
  function formatDate(date) {
    if (!date) return "Unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
  }

  // Format transaction date and time
  function formatDateTime(date) {
    return new Date(date).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    });
  }

  // Search and filter transactions
  const filteredTransactions = transactions.filter(
    (transaction) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        transaction.type,
        transaction.description,
        transaction.reference,
        transaction.status,
        transaction.amount,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesFilter =
        transactionFilter === "all" ||
        transaction.type === transactionFilter;

      return matchesSearch && matchesFilter;
    }
  );

  // Statistics cards
  const cards = [
    {
      title: "Total Deposits",
      value: formatMoney(statistics?.totalDeposits ?? 0),
      icon: ArrowDownLeft,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Total Withdrawals",
      value: formatMoney(statistics?.totalWithdrawals ?? 0),
      icon: ArrowUpRight,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Investments",
      value: formatMoney(statistics?.totalInvestments ?? 0),
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Transactions",
      value: statistics?.totalTransactions ?? 0,
      icon: ArrowLeftRight,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-8">

          <div>
            <Link
              href="/admin/wallets"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft size={18} />
              Back to Wallets
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Wallet Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View individual wallet information and transactions.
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

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {/* Loading state */}
        {loading ? (

          <div className="flex flex-col items-center gap-4 py-24">
            <LoaderCircle
              size={42}
              className="animate-spin text-emerald-600"
            />

            <p className="text-sm text-slate-500">
              Loading wallet details...
            </p>
          </div>

        ) : error || !wallet || !statistics ? (

          /* Error state */
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">

            <CircleAlert
              size={45}
              className="mx-auto text-red-500"
            />

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Unable to load wallet
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error || "Wallet information is unavailable."}
            </p>

            <button
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              className="mt-5 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>

          </div>

        ) : (

          <>

            {/* Wallet owner and balance */}
            <section className="grid gap-6 lg:grid-cols-2">

              {/* Wallet owner information */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="flex items-center gap-4">

                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">

                    {wallet.user?.role === "admin" ? (
                      <ShieldCheck size={32} />
                    ) : (
                      <UserRound size={32} />
                    )}

                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Wallet Owner
                    </p>

                    <h2 className="mt-1 text-xl font-bold capitalize text-slate-900">
                      {wallet.user?.full_name || "Unknown user"}
                    </h2>

                    <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                      {wallet.user?.role || "Unknown role"}
                    </span>
                  </div>

                </div>

                <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

                  <div>
                    <p className="text-xs text-slate-500">
                      Wallet ID
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-slate-800">
                      {wallet.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={20}
                      className="text-slate-400"
                    />

                    <div>
                      <p className="text-xs text-slate-500">
                        Wallet Created
                      </p>

                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(wallet.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <RefreshCw
                      size={20}
                      className="text-slate-400"
                    />

                    <div>
                      <p className="text-xs text-slate-500">
                        Last Updated
                      </p>

                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(wallet.updated_at)}
                      </p>
                    </div>
                  </div>

                </div>

              </div>

              {/* Wallet balance card */}
              <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 p-7 text-white shadow-sm">

                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-emerald-100">
                    Available Wallet Balance
                  </p>

                  <div className="rounded-xl bg-white/20 p-3">
                    <Wallet size={28} />
                  </div>
                </div>

                <div className="my-8">
                  <h2 className="break-words text-3xl font-bold md:text-5xl">
                    {formatMoney(statistics.currentBalance)}
                  </h2>

                  <p className="mt-3 text-sm text-emerald-100">
                    Virtual wallet funds
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-5">

                  <div>
                    <p className="text-xs text-emerald-100">
                      Currency
                    </p>

                    <p className="mt-1 font-semibold">
                      {wallet.currency}
                    </p>
                  </div>

                  <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-semibold">
                    {Number(wallet.balance) > 0
                      ? "Funded Wallet"
                      : Number(wallet.balance) === 0
                        ? "Empty Wallet"
                        : "Negative Balance"}
                  </span>

                </div>

              </div>

            </section>

            {/* Financial statistics */}
            <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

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

                    <p className="text-sm text-slate-500">
                      {card.title}
                    </p>

                    <h3 className="mt-2 break-words text-2xl font-bold text-slate-900">
                      {card.value}
                    </h3>
                  </div>
                );
              })}

            </section>

            {/* Transaction history */}
            <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Wallet Transaction History
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Transactions belonging to this wallet owner.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                  <CircleCheck size={16} />
                  {statistics.completedTransactions} Completed
                </div>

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
                    aria-label="Search transactions"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search transactions..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-800 outline-none focus:border-emerald-500"
                  />

                </div>

                <select
                  aria-label="Filter transactions"
                  value={transactionFilter}
                  onChange={(event) =>
                    setTransactionFilter(event.target.value)
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
                >
                  <option value="all">All Transactions</option>
                  <option value="deposit">Deposits</option>
                  <option value="withdrawal">Withdrawals</option>
                  <option value="investment">Investments</option>
                </select>

              </div>

              {/* Empty transaction state */}
              {filteredTransactions.length === 0 ? (

                <div className="py-16 text-center">

                  <ArrowLeftRight
                    size={40}
                    className="mx-auto text-slate-400"
                  />

                  <h3 className="mt-4 font-semibold text-slate-900">
                    No transactions found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    No transactions match your current selection.
                  </p>

                </div>

              ) : (

                /* Transaction table */
                <div className="overflow-x-auto">

                  <table className="w-full min-w-[1050px] text-left">

                    <thead className="bg-slate-50">
                      <tr className="text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-6 py-4">Transaction</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Reference</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {filteredTransactions.map((transaction) => {

                        const isDeposit =
                          transaction.type === "deposit";

                        const isWithdrawal =
                          transaction.type === "withdrawal";

                        const isDebit =
                          isWithdrawal ||
                          transaction.type === "investment";

                        const Icon = isDeposit
                          ? ArrowDownLeft
                          : isWithdrawal
                            ? ArrowUpRight
                            : transaction.type === "investment"
                              ? TrendingUp
                              : ArrowLeftRight;

                        return (
                          <tr
                            key={transaction.id}
                            className="transition hover:bg-slate-50"
                          >

                            {/* Transaction type */}
                            <td className="px-6 py-5">

                              <div className="flex items-center gap-3">

                                <div
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                    isDeposit
                                      ? "bg-emerald-100 text-emerald-600"
                                      : isWithdrawal
                                        ? "bg-orange-100 text-orange-600"
                                        : "bg-blue-100 text-blue-600"
                                  }`}
                                >
                                  <Icon size={22} />
                                </div>

                                <div>
                                  <p className="text-sm font-semibold capitalize text-slate-900">
                                    {transaction.type}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {transaction.description ||
                                      "Wallet transaction"}
                                  </p>
                                </div>

                              </div>

                            </td>

                            {/* Transaction amount */}
                            <td className="whitespace-nowrap px-6 py-5">

                              <p
                                className={`text-sm font-bold ${
                                  isDeposit
                                    ? "text-emerald-600"
                                    : "text-slate-800"
                                }`}
                              >
                                {isDeposit ? "+" : isDebit ? "-" : ""}
                                {formatMoney(transaction.amount)}
                              </p>

                            </td>

                            {/* Transaction status */}
                            <td className="px-6 py-5">

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                  transaction.status === "completed"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : transaction.status === "pending"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-red-100 text-red-700"
                                }`}
                              >
                                {transaction.status}
                              </span>

                            </td>

                            {/* Reference */}
                            <td className="px-6 py-5">

                              <p className="max-w-[220px] break-all font-mono text-xs text-slate-500">
                                {transaction.reference}
                              </p>

                            </td>

                            {/* Transaction date */}
                            <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                              {formatDateTime(transaction.created_at)}
                            </td>

                          </tr>
                        );
                      })}

                    </tbody>

                  </table>

                </div>

              )}

              {/* Table footer */}
              <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-500">
                Showing {filteredTransactions.length} of{" "}
                {transactions.length} transactions
              </div>

            </section>

            {/* Security notice */}
            <div className="mt-7 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">

              <ShieldCheck
                size={25}
                className="shrink-0 text-emerald-600"
              />

              <div>
                <h3 className="font-semibold text-emerald-900">
                  Wallet Monitoring
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                  This page provides read-only access to virtual
                  wallet balances and transaction records.
                  Wallet balances cannot be modified from this page.
                </p>
              </div>

            </div>

          </>

        )}

      </div>

    </main>
  );
}

export default function WalletDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
          <LoaderCircle
            size={40}
            className="animate-spin text-emerald-600"
          />

          <p className="text-sm text-slate-500">
            Loading wallet details...
          </p>
        </div>
      }
    >
      <WalletDetailsContent />
    </Suspense>
  );
}