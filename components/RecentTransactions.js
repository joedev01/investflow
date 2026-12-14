"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  Receipt,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

export default function RecentTransactions() {
  // Store recent transactions
  const [transactions, setTransactions] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve transactions from our existing API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTransactions() {
      try {
        const response = await fetch("/api/transactions", {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load transactions."
          );
        }

        if (!Array.isArray(result.transactions)) {
          throw new Error("Invalid transaction data.");
        }

        // Sort transactions and select the latest five
        const recentTransactions = [...result.transactions]
          .sort(
            (a, b) =>
              new Date(b.created_at) -
              new Date(a.created_at)
          )
          .slice(0, 5);

        setTransactions(recentTransactions);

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
  }, []);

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

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Recent Transactions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your latest wallet activity
          </p>
        </div>

        <Link
          href="/transactions"
          className="flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-800"
        >
          View All
          <ArrowRight size={17} />
        </Link>

      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">

          <LoaderCircle
            size={30}
            className="animate-spin text-emerald-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading transactions...
          </p>

        </div>

      ) : error ? (

        /* Error state */
        <div className="flex flex-col items-center px-5 py-12 text-center">

          <CircleAlert
            size={32}
            className="text-red-500"
          />

          <p className="mt-3 text-sm text-red-600">
            {error}
          </p>

          <Link
            href="/transactions"
            className="mt-4 text-sm font-semibold text-emerald-600"
          >
            Open Transaction History
          </Link>

        </div>

      ) : transactions.length === 0 ? (

        /* Empty state */
        <div className="flex flex-col items-center px-5 py-12 text-center">

          <Receipt
            size={40}
            className="text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-900">
            No transactions yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Your recent transactions will appear here.
          </p>

        </div>

      ) : (

        /* Display transaction records */
        <div className="divide-y divide-slate-100">

          {transactions.map((transaction) => {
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
                className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-slate-50"
              >

                {/* Transaction details */}
                <div className="flex min-w-0 items-center gap-3">

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isDeposit
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-orange-50 text-orange-600"
                    }`}
                  >
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold capitalize text-slate-900">
                      {transaction.description ||
                        transaction.type}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(transaction.created_at)}
                    </p>
                  </div>

                </div>

                {/* Amount and status */}
                <div className="ml-auto text-right">

                  <p
                    className={`text-sm font-bold ${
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
                    className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium capitalize ${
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

    </section>
  );
}