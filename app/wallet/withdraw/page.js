"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Wallet,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

export default function WithdrawPage() {
  // Store wallet information
  const [balance, setBalance] = useState(null);

  // Store withdrawal amount
  const [amount, setAmount] = useState("");

  // Loading states
  const [walletLoading, setWalletLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  // Feedback messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Format amounts in Nigerian naira
  function formatMoney(value) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(value);
  }

  // Retrieve the current wallet balance
  async function fetchWallet() {
    setWalletLoading(true);

    try {
      const response = await fetch("/api/wallet", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to retrieve wallet."
        );
      }

      const walletBalance = Number(result.wallet?.balance);

      if (!Number.isFinite(walletBalance)) {
        throw new Error("Wallet balance is unavailable.");
      }

      setBalance(walletBalance);
    } catch (error) {
      setBalance(null);
      setError(error.message);
    } finally {
      setWalletLoading(false);
    }
  }

  // Load wallet when the page opens
  useEffect(() => {
    fetchWallet();
  }, []);

  // Handle withdrawal submission
  async function handleWithdrawal(event) {
    event.preventDefault();

    if (loading || walletLoading) return;

    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    // Validate withdrawal amount
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 100 ||
      numericAmount > 1000000 ||
      Math.abs(
        numericAmount * 100 -
          Math.round(numericAmount * 100)
      ) > 0.000001
    ) {
      setError(
        "Enter a valid amount between ₦100 and ₦1,000,000."
      );
      return;
    }

    // Check available balance
    if (balance === null) {
      setError("Wallet balance is unavailable.");
      return;
    }

    if (numericAmount > balance) {
      setError("Insufficient wallet balance.");
      return;
    }

    setLoading(true);

    try {
      // Send withdrawal request to our API
      const response = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: numericAmount,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Withdrawal failed."
        );
      }

      // Display success message
      setSuccess(
        `Virtual withdrawal of ${formatMoney(
          numericAmount
        )} completed successfully.`
      );

      // Clear the input
      setAmount("");

      // Retrieve updated balance from Supabase
      await fetchWallet();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const numericAmount = Number(amount) || 0;

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">

          <Link
            href="/wallet"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={19} />
            Back to Wallet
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

      {/* Main content */}
      <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">

        {/* Wallet balance card */}
        <div className="mb-6 rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-900 p-6 text-white shadow-lg sm:p-8">

          <div className="mb-5 flex items-center gap-3">
            <Wallet size={24} />

            <p className="text-sm text-emerald-100">
              Available Wallet Balance
            </p>
          </div>

          <h2 className="break-words text-3xl font-bold sm:text-4xl">
            {walletLoading
              ? "Loading..."
              : balance === null
                ? "Unavailable"
                : formatMoney(balance)}
          </h2>

          <p className="mt-3 text-sm text-emerald-200">
            NGN · Demo Wallet
          </p>

        </div>

        {/* Withdrawal form card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <h1 className="text-2xl font-bold text-slate-900">
            Withdraw Funds
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Enter the amount you would like to withdraw
            from your demo wallet.
          </p>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <CircleAlert size={20} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <CheckCircle2 size={20} className="shrink-0" />
              {success}
            </div>
          )}

          <form
            onSubmit={handleWithdrawal}
            className="mt-7 space-y-6"
          >

            {/* Amount input */}
            <div>
              <label
                htmlFor="amount"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Withdrawal Amount (NGN)
              </label>

              <div className="relative">

                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                  ₦
                </span>

                <input
                  id="amount"
                  type="number"
                  min="100"
                  max="1000000"
                  step="0.01"
                  value={amount}
                  onChange={(event) =>
                    setAmount(event.target.value)
                  }
                  placeholder="Enter amount"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-10 pr-4 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

              </div>

              <p className="mt-2 text-xs text-slate-500">
                Minimum withdrawal: ₦100
              </p>
            </div>

            {/* Quick amount buttons */}
            <div className="grid grid-cols-3 gap-2">

              {[5000, 10000, 20000].map((value) => (
                <button
                  key={value}
                  type="button"
                  disabled={loading}
                  onClick={() => setAmount(String(value))}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  ₦{value.toLocaleString()}
                </button>
              ))}

            </div>

            {/* Withdrawal summary */}
            <div className="space-y-4 rounded-xl bg-slate-50 p-4">

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-500">
                  Withdrawal Amount
                </span>

                <span className="font-semibold text-slate-900">
                  {formatMoney(numericAmount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-500">
                  Remaining Balance
                </span>

                <span
                  className={`font-semibold ${
                    balance !== null &&
                    numericAmount > balance
                      ? "text-red-600"
                      : "text-emerald-600"
                  }`}
                >
                  {balance === null
                    ? "Unavailable"
                    : formatMoney(balance - numericAmount)}
                </span>
              </div>

            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={
                loading ||
                walletLoading ||
                balance === null ||
                numericAmount < 100 ||
                numericAmount > balance
              }
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Processing...
                </>
              ) : (
                <>
                  Confirm Withdrawal
                  <ArrowRight size={20} />
                </>
              )}

            </button>

          </form>

          {/* Demo notice */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

            <ShieldCheck
              size={22}
              className="shrink-0 text-emerald-600"
            />

            <p className="text-xs leading-relaxed text-emerald-800">
              This is a virtual withdrawal for demonstration
              purposes only. No real money will be transferred
              to a bank account.
            </p>

          </div>

        </div>

      </div>
    </main>
  );
}