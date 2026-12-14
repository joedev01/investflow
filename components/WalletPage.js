"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

import {
  Wallet,
  TrendingUp,
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Plus,
  ReceiptText,
  ShieldCheck,
  CircleAlert,
  LoaderCircle,
  Clock,
} from "lucide-react";

export default function WalletPage({ user }) {

  // Wallet information
  const [wallet, setWallet] = useState(null);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve wallet information from our API
  const fetchWallet = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/wallet", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to retrieve wallet."
        );
      }

      setWallet(result.wallet);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }, []);

  // Retrieve wallet when the page opens
  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  // Format currency in Nigerian naira
  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  }

  // Display wallet balance
  const balance = loading
    ? "Loading..."
    : error || !wallet
      ? "Unavailable"
      : formatCurrency(wallet.balance);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">

          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xl font-bold text-emerald-600"
          >
            <TrendingUp size={27} />
            InvestFlow
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

        </div>

      </header>

      {/* Main content */}
      <div className="mx-auto max-w-6xl px-5 py-8">

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold">
              My Wallet
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your virtual funds and wallet transactions.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchWallet}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Refresh Balance
          </button>

        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            <CircleAlert size={20} />
            {error}
          </div>
        )}

        {/* Wallet balance card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-lg sm:p-10">

          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />

          <div className="pointer-events-none absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative">

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/15 p-3">
                  <Wallet size={26} />
                </div>

                <p className="font-medium text-emerald-100">
                  Available Balance
                </p>
              </div>

              <ShieldCheck size={26} />

            </div>

            {/* Actual wallet balance */}
            <h2 className="mt-7 break-words text-3xl font-bold sm:text-5xl">
              {balance}
            </h2>

            <p className="mt-3 text-sm text-emerald-100">
              InvestFlow Virtual Wallet
            </p>

            <p className="mt-1 text-sm text-emerald-100">
              Account holder: {user.fullName}
            </p>

            {/* Wallet action buttons */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:max-w-md">

              {/* Deposit button */}
              <Link
  href="/wallet/deposit"
  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white transition hover:bg-emerald-500"
>
  <Plus size={21} />
  Deposit
</Link>

              {/* Withdrawal button */}
              <Link
  href="/wallet/withdraw"
  className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-4 font-semibold text-white transition hover:bg-white/20"
>
  <ArrowUpRight size={21} />
  Withdraw
</Link>

            </div>

          </div>

        </section>

        {/* Wallet statistics */}
        <section className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

          {/* Total deposits */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">

            <div className="mb-4 w-fit rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <ArrowDownLeft size={25} />
            </div>

            <p className="text-sm font-medium text-slate-500">
              Total Deposits
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              —
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Deposit tracking coming soon
            </p>

          </div>

          {/* Total withdrawals */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">

            <div className="mb-4 w-fit rounded-xl bg-orange-100 p-3 text-orange-600">
              <ArrowUpRight size={25} />
            </div>

            <p className="text-sm font-medium text-slate-500">
              Total Withdrawals
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              —
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Withdrawal tracking coming soon
            </p>

          </div>

        </section>

        {/* Transaction history */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">

          <div className="flex items-center gap-3 border-b border-slate-200 p-6">

            <ReceiptText
              size={24}
              className="text-emerald-600"
            />

            <div>
              <h2 className="text-xl font-bold">
                Transaction History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monitor your wallet activities.
              </p>
            </div>

          </div>

          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">

            <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
              <Clock size={35} />
            </div>

            <h3 className="text-lg font-semibold">
              Transaction tracking coming soon
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Your deposit and withdrawal records will appear
              here when the transaction system is connected.
            </p>

          </div>

        </section>

        {/* Security information */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5">

          <ShieldCheck
            size={24}
            className="shrink-0 text-emerald-600"
          />

          <div>
            <h3 className="font-semibold text-emerald-800">
              Virtual Wallet
            </h3>

            <p className="mt-1 text-sm text-emerald-700">
              This wallet is for demonstration purposes.
              No real money is processed.
            </p>
          </div>

        </div>

        {/* Loading indicator */}
        {loading && (
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-emerald-600">

            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Retrieving wallet information...

          </div>
        )}

      </div>

    </main>
  );
}