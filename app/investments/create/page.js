"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Wallet,
  Clock,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

export default function CreateInvestmentPage() {
  // Store plan and wallet information
  const [plan, setPlan] = useState(null);
  const [balance, setBalance] = useState(null);

  // Store investment amount
  const [amount, setAmount] = useState("");

  // Loading states
  const [pageLoading, setPageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Feedback messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Format Nigerian naira
  function formatMoney(value) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(value));
  }

  // Retrieve selected plan and wallet balance
  useEffect(() => {
    const controller = new AbortController();

    async function loadInvestmentData() {
      try {
        // Retrieve plan ID from the URL
        const params = new URLSearchParams(
          window.location.search
        );

        const planId = params.get("planId");

        if (!planId) {
          throw new Error(
            "Please select an investment plan first."
          );
        }

        // Retrieve plans and wallet simultaneously
        const [plansResponse, walletResponse] =
          await Promise.all([
            fetch("/api/plans", {
              cache: "no-store",
              signal: controller.signal,
            }),

            fetch("/api/wallet", {
              cache: "no-store",
              signal: controller.signal,
            }),
          ]);

        const plansResult = await plansResponse.json();
        const walletResult = await walletResponse.json();

        if (
          !plansResponse.ok ||
          !plansResult.success
        ) {
          throw new Error(
            "Unable to retrieve investment plans."
          );
        }

        if (
          !walletResponse.ok ||
          !walletResult.success
        ) {
          throw new Error(
            walletResult.message ||
              "Unable to retrieve wallet."
          );
        }

        // Find the selected investment plan
        const selectedPlan = plansResult.plans.find(
          (item) => item.id === planId
        );

        if (!selectedPlan) {
          throw new Error(
            "This investment plan is unavailable."
          );
        }

        const walletBalance = Number(
          walletResult.wallet?.balance
        );

        if (!Number.isFinite(walletBalance)) {
          throw new Error(
            "Wallet balance is unavailable."
          );
        }

        // Save retrieved information
        setPlan(selectedPlan);
        setBalance(walletBalance);

        // Set default amount to plan minimum
        setAmount(
          String(selectedPlan.minimum_amount)
        );

      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setPageLoading(false);
        }
      }
    }

    loadInvestmentData();

    return () => controller.abort();
  }, []);

  // Submit investment
  async function handleInvestment(event) {
    event.preventDefault();

    if (submitting || success || !plan) return;

    setError("");

    const numericAmount = Number(amount);

    // Validate investment amount
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 100 ||
      numericAmount > 1000000 ||
      Math.abs(
        numericAmount * 100 -
          Math.round(numericAmount * 100)
      ) > 0.000001
    ) {
      setError("Enter a valid investment amount.");
      return;
    }

    // Check plan minimum
    if (
      numericAmount < Number(plan.minimum_amount)
    ) {
      setError(
        `Minimum investment is ${formatMoney(
          plan.minimum_amount
        )}.`
      );
      return;
    }

    // Check wallet balance
    if (
      balance === null ||
      numericAmount > balance
    ) {
      setError("Insufficient wallet balance.");
      return;
    }

    setSubmitting(true);

    try {
      // Send investment request to backend
      const response = await fetch(
        "/api/investments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            planId: plan.id,
            amount: numericAmount,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Unable to create investment."
        );
      }

      // Update wallet balance
      setBalance(Number(result.balance));

      // Display successful investment message
      setSuccess(
        `Your virtual investment of ${formatMoney(
          numericAmount
        )} in ${plan.name} was created successfully.`
      );

    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const numericAmount = Number(amount) || 0;

  const minimumAmount = Number(
    plan?.minimum_amount || 0
  );

  const invalidAmount =
    !Number.isFinite(numericAmount) ||
    numericAmount < minimumAmount ||
    numericAmount < 100 ||
    numericAmount > 1000000 ||
    Math.abs(
      numericAmount * 100 -
        Math.round(numericAmount * 100)
    ) > 0.000001;

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">

          <Link
            href="/plans"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={20} />
            Back to Plans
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

      <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">

        {/* Loading state */}
        {pageLoading ? (
          <div className="flex flex-col items-center py-20">

            <LoaderCircle
              size={36}
              className="animate-spin text-emerald-600"
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading investment information...
            </p>

          </div>

        ) : !plan ? (

          /* Plan unavailable */
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">

            <CircleAlert
              size={40}
              className="mx-auto text-red-500"
            />

            <p className="mt-4 text-red-600">
              {error}
            </p>

            <Link
              href="/plans"
              className="mt-5 inline-flex rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white"
            >
              Explore Plans
            </Link>

          </div>

        ) : (

          <>

            {/* Wallet balance */}
            <div className="mb-6 rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-lg sm:p-8">

              <div className="flex items-center gap-3">
                <Wallet size={24} />

                <p className="text-sm text-emerald-100">
                  Available Wallet Balance
                </p>
              </div>

              <h2 className="mt-4 break-words text-3xl font-bold sm:text-4xl">
                {formatMoney(balance)}
              </h2>

              <Link
                href="/wallet/deposit"
                className="mt-4 inline-block text-sm font-semibold text-emerald-100 hover:text-white"
              >
                Add Virtual Funds →
              </Link>

            </div>

            {/* Investment card */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

              {/* Selected plan */}
              <div className="flex items-center gap-4">

                <div className="rounded-xl bg-emerald-50 p-4 text-emerald-600">
                  <TrendingUp size={28} />
                </div>

                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {plan.name}
                  </h1>

                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <Clock size={16} />
                    {plan.duration_days} days
                  </p>
                </div>

              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-500">
                {plan.description}
              </p>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
                >
                  <CircleAlert
                    size={20}
                    className="shrink-0"
                  />
                  {error}
                </div>
              )}

              {/* Success message */}
              {success ? (

                <div
                  role="status"
                  className="mt-6 rounded-2xl bg-emerald-50 p-6 text-center"
                >

                  <CheckCircle2
                    size={48}
                    className="mx-auto text-emerald-600"
                  />

                  <h2 className="mt-4 text-xl font-bold text-emerald-800">
                    Investment Successful
                  </h2>

                  <p className="mt-3 text-sm text-emerald-700">
                    {success}
                  </p>

                  <div className="mt-5 space-y-3">

  {/* View investment portfolio */}
  <Link
    href="/my-investments"
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-500"
  >
    <TrendingUp size={20} />
    View My Investments
    <ArrowRight size={20} />
  </Link>

  {/* Return to user dashboard */}
  <Link
    href="/dashboard"
    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-4 font-semibold text-emerald-700 transition hover:bg-emerald-100"
  >
    Return to Dashboard
  </Link>

</div>
                </div>

              ) : (

                <form
                  onSubmit={handleInvestment}
                  className="mt-7 space-y-6"
                >

                  {/* Investment amount */}
                  <div>

                    <label
                      htmlFor="amount"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Investment Amount (NGN)
                    </label>

                    <div className="relative">

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                        ₦
                      </span>

                      <input
                        id="amount"
                        type="number"
                        min={minimumAmount}
                        max="1000000"
                        step="0.01"
                        required
                        disabled={submitting}
                        value={amount}
                        onChange={(event) =>
                          setAmount(event.target.value)
                        }
                        placeholder="Enter amount"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-10 pr-4 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />

                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Minimum investment:{" "}
                      {formatMoney(minimumAmount)}
                    </p>

                  </div>

                  {/* Quick amount buttons */}
                  <div className="grid grid-cols-3 gap-2">

                    {[
                      minimumAmount,
                      minimumAmount * 2,
                      minimumAmount * 3,
                    ].map((value) => (
                      <button
                        key={value}
                        type="button"
                        disabled={
                          submitting ||
                          value > balance ||
                          value > 1000000
                        }
                        onClick={() =>
                          setAmount(String(value))
                        }
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 sm:text-sm"
                      >
                        ₦{value.toLocaleString()}
                      </button>
                    ))}

                  </div>

                  {/* Investment summary */}
                  <div className="space-y-4 rounded-xl bg-slate-50 p-5">

                    <h3 className="font-semibold text-slate-900">
                      Investment Summary
                    </h3>

                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Investment Amount
                      </span>

                      <span className="font-semibold text-slate-900">
                        {formatMoney(numericAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Duration
                      </span>

                      <span className="font-semibold text-slate-900">
                        {plan.duration_days} days
                      </span>
                    </div>

                    <div className="border-t border-slate-200 pt-4">

                      <div className="flex justify-between gap-3 text-sm">

                        <span className="text-slate-500">
                          Remaining Balance
                        </span>

                        <span
                          className={`font-bold ${
                            numericAmount > balance
                              ? "text-red-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {formatMoney(
                            balance - numericAmount
                          )}
                        </span>

                      </div>

                    </div>

                  </div>

                  {/* Insufficient balance warning */}
                  {numericAmount > balance && (
                    <p className="text-sm text-red-600">
                      Insufficient wallet balance.
                      Please add virtual funds.
                    </p>
                  )}

                  {/* Submit investment */}
                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      invalidAmount ||
                      balance === null ||
                      numericAmount > balance
                    }
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={20}
                          className="animate-spin"
                        />
                        Processing Investment...
                      </>
                    ) : (
                      <>
                        Confirm Investment
                        <ArrowRight size={20} />
                      </>
                    )}

                  </button>

                </form>

              )}

              {/* Security notice */}
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                <ShieldCheck
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <p className="text-xs leading-relaxed text-emerald-800">
                  This is a virtual investment for
                  demonstration purposes only. No real
                  money is invested and no financial
                  returns are guaranteed.
                </p>

              </div>

            </section>

          </>

        )}

      </div>
    </main>
  );
}