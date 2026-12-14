"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Wallet,
  ShieldCheck,
  CircleAlert,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

export default function DepositPage() {
  // Store the deposit amount
  const [amount, setAmount] = useState("");

  // Store wallet information
  const [balance, setBalance] = useState(null);

  // Control loading and feedback messages
  const [loading, setLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Quick deposit amounts
  const quickAmounts = [5000, 10000, 50000, 100000];

  // Format numbers in Nigerian naira
  function formatCurrency(value) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(value));
  }

  // Retrieve the user's current wallet balance
  useEffect(() => {
    const controller = new AbortController();

    async function fetchWallet() {
      try {
        const response = await fetch("/api/wallet", {
          signal: controller.signal,
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }

        if (!response.ok || !result.success || !result.wallet) {
          throw new Error("Unable to retrieve wallet.");
        }

        setBalance(result.wallet.balance);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setWalletLoading(false);
        }
      }
    }

    fetchWallet();

    return () => controller.abort();
  }, []);

  // Handle the virtual deposit
  async function handleDeposit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    // Validate the amount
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
        "Enter an amount between ₦100 and ₦1,000,000 with at most two decimal places."
      );
      return;
    }

    setLoading(true);

    try {
      // Send the amount to our Deposit API
      const response = await fetch("/api/wallet/deposit", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          amount: numericAmount,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Deposit failed."
        );
      }

      // Update the displayed wallet balance
      setBalance(result.balance);

      // Display success message
      setSuccess(
        `${formatCurrency(numericAmount)} deposited successfully into your virtual wallet.`
      );

      // Clear the input field
      setAmount("");

    } catch (error) {
      setError(
        error.message ||
        "Unable to confirm deposit. Check your wallet before retrying."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:py-12">

      <div className="mx-auto max-w-xl">

        {/* Back to dashboard */}
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Wallet balance card */}
        <div className="mb-6 rounded-3xl bg-gradient-to-r from-emerald-800 to-emerald-500 p-6 text-white shadow-lg sm:p-8">

          <div className="mb-5 flex items-center justify-between">

            <p className="text-sm text-emerald-100">
              Available Virtual Balance
            </p>

            <Wallet size={28} />

          </div>

          <h1 className="break-all text-3xl font-bold sm:text-4xl">
            {walletLoading
              ? "Loading..."
              : balance === null
                ? "Unavailable"
                : formatCurrency(balance)}
          </h1>

          <p className="mt-3 text-sm text-emerald-100">
            InvestFlow Wallet
          </p>

        </div>

        {/* Deposit form */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <h2 className="text-2xl font-bold text-slate-900">
            Deposit Funds
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Fund your virtual investment wallet.
          </p>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600"
            >
              <CircleAlert size={20} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div
              role="status"
              className="mt-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <CheckCircle2 size={20} className="shrink-0" />
              {success}
            </div>
          )}

          <form onSubmit={handleDeposit} className="mt-6">

            {/* Amount input */}
            <label
              htmlFor="amount"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Deposit Amount (NGN)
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-10 pr-4 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

            </div>

            <p className="mt-2 text-xs text-slate-500">
              Minimum: ₦100 | Maximum: ₦1,000,000
            </p>

            {/* Quick deposit buttons */}
            <div className="mt-6">

              <p className="mb-3 text-sm font-semibold text-slate-700">
                Quick Amounts
              </p>

              <div className="grid grid-cols-2 gap-3">

                {quickAmounts.map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={loading}
                    onClick={() => setAmount(String(value))}
                    className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      Number(amount) === value
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {formatCurrency(value)}
                  </button>
                ))}

              </div>

            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || walletLoading || balance === null}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Processing Deposit...
                </>
              ) : (
                <>
                  Confirm Virtual Deposit
                  <ArrowRight size={20} />
                </>
              )}

            </button>

          </form>

          {/* Virtual money notice */}
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4">

            <ShieldCheck
              size={22}
              className="shrink-0 text-emerald-600"
            />

            <div>

              <p className="text-sm font-semibold text-slate-700">
                Virtual Deposit System
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                This deposit is for demonstration and learning
                purposes only. No real money is charged or
                transferred.
              </p>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
}