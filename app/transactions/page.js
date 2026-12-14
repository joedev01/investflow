"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Wallet,
  Receipt,
  Search,
  LoaderCircle,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

export default function TransactionsPage() {
  // Store transaction records
  const [transactions, setTransactions] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Format money in Nigerian naira
  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(amount));
  }

  // Format transaction dates
  function formatDate(date) {
    return new Date(date).toLocaleString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    });
  }

  // Retrieve transactions from our backend
  async function fetchTransactions(signal) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/transactions", {
        cache: "no-store",
        signal,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to retrieve transactions."
        );
      }

      if (!Array.isArray(result.transactions)) {
        throw new Error("Invalid transaction data.");
      }

      setTransactions(result.transactions);
    } catch (error) {
      if (error.name !== "AbortError") {
        setTransactions([]);
        setError(error.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  // Load transactions when the page opens
  useEffect(() => {
    const controller = new AbortController();

    fetchTransactions(controller.signal);

    return () => controller.abort();
  }, []);

  // Calculate completed deposits
  const totalDeposits = transactions
    .filter(
      (transaction) =>
        transaction.type === "deposit" &&
        transaction.status === "completed"
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount),
      0
    );

  // Calculate completed withdrawals
  const totalWithdrawals = transactions
    .filter(
      (transaction) =>
        transaction.type === "withdrawal" &&
        transaction.status === "completed"
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount),
      0
    );

  // Search and filter transactions
  const filteredTransactions = transactions
    .filter((transaction) => {
      const matchesFilter =
        filter === "all" || transaction.type === filter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch = [
        transaction.type,
        transaction.description,
        transaction.reference,
        transaction.status,
        transaction.amount,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchText)
      );

      return matchesFilter && matchesSearch;
    })
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

  // Summary cards
  const statistics = [
    {
      title: "Total Deposits",
      value: formatMoney(totalDeposits),
      icon: ArrowDownLeft,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      title: "Total Withdrawals",
      value: formatMoney(totalWithdrawals),
      icon: ArrowUpRight,
      color: "text-orange-600",
      background: "bg-orange-50",
    },
    {
      title: "Net Deposits",
      value: formatMoney(totalDeposits - totalWithdrawals),
      icon: Wallet,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      title: "Total Transactions",
      value: transactions.length,
      icon: Receipt,
      color: "text-purple-600",
      background: "bg-purple-50",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">

          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-emerald-700"
          >
            <TrendingUp size={24} />
            InvestFlow
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Transaction History
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor and manage your virtual financial activity.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => fetchTransactions()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${stat.background}`}
                >
                  <Icon
                    size={24}
                    className={stat.color}
                  />
                </div>

                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">
                  {loading
                    ? "Loading..."
                    : error
                      ? "Unavailable"
                      : stat.value}
                </h2>

              </div>
            );
          })}

        </div>

        {/* Transaction history container */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-5 sm:p-6">

            <h2 className="text-xl font-bold text-slate-900">
              All Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View your deposits, withdrawals and other activity.
            </p>

            {/* Search and filter */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">

                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search transactions..."
                  aria-label="Search transactions"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-500"
                />

              </div>

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value)
                }
                aria-label="Filter transaction type"
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value="all">
                  All Transactions
                </option>

                <option value="deposit">
                  Deposits
                </option>

                <option value="withdrawal">
                  Withdrawals
                </option>

                <option value="investment">
                  Investments
                </option>
              </select>

            </div>
          </div>

          {/* Loading state */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">

              <LoaderCircle
                size={32}
                className="animate-spin text-emerald-600"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading transactions...
              </p>

            </div>

          ) : error ? (

            /* Error state */
            <div className="flex flex-col items-center px-5 py-16 text-center">

              <CircleAlert
                size={36}
                className="text-red-500"
              />

              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>

              <button
                onClick={() => fetchTransactions()}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Try Again
              </button>

            </div>

          ) : filteredTransactions.length === 0 ? (

            /* Empty state */
            <div className="flex flex-col items-center px-5 py-16 text-center">

              <Receipt
                size={42}
                className="text-slate-300"
              />

              <h3 className="mt-4 font-semibold text-slate-900">
                No transactions found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your matching transactions will appear here.
              </p>

            </div>

          ) : (

            /* Transaction records */
            <div className="divide-y divide-slate-100">

              {filteredTransactions.map((transaction) => {
                const isDeposit =
                  transaction.type === "deposit";

                const isOutgoing =
                  transaction.type === "withdrawal" ||
                  transaction.type === "investment";

                const Icon = isDeposit
                  ? ArrowDownLeft
                  : isOutgoing
                    ? ArrowUpRight
                    : Receipt;

                return (
                  <div
                    key={transaction.id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                  >

                    {/* Transaction information */}
                    <div className="flex min-w-0 items-start gap-4">

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          isDeposit
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-orange-50 text-orange-600"
                        }`}
                      >
                        <Icon size={23} />
                      </div>

                      <div className="min-w-0">

                        <h3 className="font-semibold capitalize text-slate-900">
                          {transaction.description ||
                            transaction.type}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(transaction.created_at)}
                        </p>

                        <p className="mt-1 break-all text-xs text-slate-400">
                          Ref: {transaction.reference}
                        </p>

                      </div>

                    </div>

                    {/* Amount and status */}
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">

                      <p
                        className={`font-bold ${
                          isDeposit
                            ? "text-emerald-600"
                            : "text-slate-900"
                        }`}
                      >
                        {isDeposit
                          ? "+"
                          : isOutgoing
                            ? "−"
                            : ""}
                        {formatMoney(transaction.amount)}
                      </p>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          transaction.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : transaction.status === "pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {transaction.status}
                      </span>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

          {/* Transaction count */}
          {!loading && !error && (
            <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
              Showing {filteredTransactions.length} of{" "}
              {transactions.length} transactions
            </div>
          )}

        </section>

        {/* Demo notice */}
        <p className="mt-6 text-center text-xs text-slate-400">
          InvestFlow Demo Platform · All transactions are virtual.
        </p>

      </div>
    </main>
  );
}