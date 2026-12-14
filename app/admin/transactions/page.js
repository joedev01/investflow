"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  TrendingUp,
  RefreshCw,
  Search,
  LoaderCircle,
  CircleAlert,
  ShieldCheck,
  Receipt,
} from "lucide-react";

export default function AdminTransactionsPage() {
  // Store transaction records
  const [transactions, setTransactions] = useState([]);

  // Store transaction statistics
  const [statistics, setStatistics] = useState(null);

  // Control loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Control search and filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Control refresh requests
  const [refreshKey, setRefreshKey] = useState(0);

  // Retrieve transactions from our Admin API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTransactions() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/transactions",
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load transactions."
          );
        }

        setTransactions(result.transactions);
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

    fetchTransactions();

    return () => controller.abort();

  }, [refreshKey]);

  // Format money in Nigerian naira
  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  }

  // Format transaction dates
  function formatDate(date) {
    return new Date(date).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    });
  }

  // Filter and search transaction records
  const filteredTransactions = transactions.filter(
    (transaction) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        transaction.user?.full_name,
        transaction.reference,
        transaction.description,
        transaction.type,
        transaction.amount,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesType =
        typeFilter === "all" ||
        transaction.type === typeFilter;

      const matchesStatus =
        statusFilter === "all" ||
        transaction.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    }
  );

  // Display statistics safely
  function displayStatistic(value, money = true) {
    if (loading) return "Loading...";
    if (error || value == null) return "Unavailable";

    return money ? formatMoney(value) : String(value);
  }

  // Statistics cards
  const cards = [
    {
      title: "Total Deposits",
      value: displayStatistic(statistics?.totalDeposits),
      icon: ArrowDownLeft,
      color: "bg-emerald-100 text-emerald-600",
      description: "Completed virtual deposits",
    },
    {
      title: "Total Withdrawals",
      value: displayStatistic(statistics?.totalWithdrawals),
      icon: ArrowUpRight,
      color: "bg-orange-100 text-orange-600",
      description: "Completed virtual withdrawals",
    },
    {
      title: "Total Invested",
      value: displayStatistic(statistics?.totalInvestments),
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-600",
      description: "Completed investment transactions",
    },
    {
      title: "Total Transactions",
      value: displayStatistic(
        statistics?.totalTransactions,
        false
      ),
      icon: ArrowLeftRight,
      color: "bg-purple-100 text-purple-600",
      description: "All recorded transactions",
    },
  ];

  // Transaction type appearance
  function getTypeStyle(type) {
    switch (type) {
      case "deposit":
        return "bg-emerald-100 text-emerald-700";

      case "withdrawal":
        return "bg-orange-100 text-orange-700";

      case "investment":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  // Transaction status appearance
  function getStatusStyle(status) {
    switch (status) {
      case "completed":
        return "bg-emerald-100 text-emerald-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "failed":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-8">

          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Transaction Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor all InvestFlow virtual financial activities.
            </p>
          </div>

          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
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

        {/* Statistics cards */}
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

        {/* Transactions section */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Section heading */}
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900">
              All Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and monitor registered users' transaction records.
            </p>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search name, reference or amount..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>

            {/* Transaction type filter */}
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposits</option>
              <option value="withdrawal">Withdrawals</option>
              <option value="investment">Investments</option>
            </select>

            {/* Transaction status filter */}
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>

          </div>

          {/* Loading state */}
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <LoaderCircle
                size={32}
                className="animate-spin text-emerald-600"
              />

              <p className="text-sm text-slate-500">
                Loading transactions...
              </p>
            </div>

          ) : error ? (

            /* Error state */
            <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">

              <CircleAlert
                size={36}
                className="text-red-500"
              />

              <h3 className="font-semibold text-slate-900">
                Unable to load transactions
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

          ) : filteredTransactions.length === 0 ? (

            /* Empty state */
            <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">

              <Receipt
                size={40}
                className="text-slate-400"
              />

              <h3 className="font-semibold text-slate-900">
                No transactions found
              </h3>

              <p className="text-sm text-slate-500">
                Try changing your search or filters.
              </p>

            </div>

          ) : (

            /* Transactions table */
            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px] text-left">

                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Reference</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredTransactions.map((transaction) => (

                    <tr
                      key={transaction.id}
                      className="transition hover:bg-slate-50"
                    >

                      {/* User information */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                            {transaction.user?.full_name
                              ?.charAt(0)
                              .toUpperCase() || "U"}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {transaction.user?.full_name ||
                                "Unknown user"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {transaction.description}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Transaction type */}
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getTypeStyle(transaction.type)}`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-6 py-5">

                        <span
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
                          {formatMoney(transaction.amount)}
                        </span>

                      </td>

                      {/* Reference */}
                      <td className="px-6 py-5">
                        <span
                          title={transaction.reference}
                          className="font-mono text-xs text-slate-500"
                        >
                          {transaction.reference?.slice(0, 12)}...
                        </span>
                      </td>

                      {/* Transaction date */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                        {formatDate(transaction.created_at)}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(transaction.status)}`}
                        >
                          {transaction.status}
                        </span>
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
              Showing {filteredTransactions.length} of{" "}
              {transactions.length} transactions
            </div>
          )}

        </section>

        {/* Security notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">

          <ShieldCheck
            size={23}
            className="shrink-0 text-emerald-600"
          />

          <p className="text-sm leading-relaxed text-emerald-800">
            This page displays virtual transaction records.
            Real payment processing and manual transaction
            modifications are not enabled.
          </p>

        </div>

      </div>

    </main>
  );
}