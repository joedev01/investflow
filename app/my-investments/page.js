"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Wallet,
  Clock,
  CalendarDays,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

export default function MyInvestmentsPage() {

  // Store investments from Supabase
  const [investments, setInvestments] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Investment status filter
  const [filter, setFilter] = useState("all");

  // Refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  // Current time for investment progress
  const [currentTime, setCurrentTime] = useState(null);

  // Format Nigerian naira
  function formatMoney(value) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(value));
  }

  // Format investment dates
  function formatDate(value) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    }).format(new Date(value));
  }

  // Retrieve investments from our API
  useEffect(() => {

    const controller = new AbortController();

    async function fetchInvestments() {
      setLoading(true);
      setError("");

      try {

        const response = await fetch(
          "/api/investments",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Unable to retrieve investments."
          );
        }

        setInvestments(result.investments);
        setCurrentTime(Date.now());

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

    fetchInvestments();

    return () => controller.abort();

  }, [refreshKey]);

  // Calculate total invested amount
  const totalInvested = investments.reduce(
    (total, investment) =>
      total + Number(investment.amount),
    0
  );

  // Calculate active investments
  const activeInvestments = investments.filter(
    (investment) => investment.status === "active"
  ).length;

  // Calculate completed investments
  const completedInvestments = investments.filter(
    (investment) => investment.status === "completed"
  ).length;

  // Calculate cancelled investments
  const cancelledInvestments = investments.filter(
    (investment) => investment.status === "cancelled"
  ).length;

  // Filter investments by status
  const filteredInvestments = investments.filter(
    (investment) =>
      filter === "all" ||
      investment.status === filter
  );

  // Calculate investment progress
  function calculateProgress(investment) {

    const start = new Date(
      investment.start_date
    ).getTime();

    const end = new Date(
      investment.end_date
    ).getTime();

    const now = currentTime ?? start;

    const totalDuration = end - start;
    const elapsed = now - start;

    if (totalDuration <= 0) return 0;

    const progress =
      (elapsed / totalDuration) * 100;

    return Math.min(
      100,
      Math.max(0, Math.floor(progress))
    );
  }

  // Calculate remaining days
  function calculateRemainingDays(investment) {

    const end = new Date(
      investment.end_date
    ).getTime();

    const now = currentTime ??
      new Date(investment.start_date).getTime();

    const remaining = end - now;

    return Math.max(
      0,
      Math.ceil(
        remaining / (1000 * 60 * 60 * 24)
      )
    );
  }

  // Investment status styling
  function getStatusStyle(status) {

    switch (status) {

      case "active":
        return "bg-emerald-100 text-emerald-700";

      case "completed":
        return "bg-blue-100 text-blue-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  // Statistics cards
  const statistics = [
    {
      name: "Active Investments",
      value: activeInvestments,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      name: "Completed Investments",
      value: completedInvestments,
      icon: CheckCircle2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      name: "Cancelled Investments",
      value: cancelledInvestments,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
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
            Dashboard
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
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>

            <h1 className="text-3xl font-bold text-slate-900">
              My Investments
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track and manage your investment portfolio.
            </p>

          </div>

          <Link
            href="/plans"
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-500"
          >
            Explore Plans
            <ArrowRight size={20} />
          </Link>

        </div>

        {/* Total investment balance */}
        <section className="mb-6 rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-lg sm:p-8">

          <div className="flex items-center gap-3">

            <Wallet size={26} />

            <p className="text-sm text-emerald-100">
              Total Invested
            </p>

          </div>

          <h2 className="mt-4 break-words text-3xl font-bold sm:text-5xl">

            {loading
              ? "Loading..."
              : error
                ? "Unavailable"
                : formatMoney(totalInvested)}

          </h2>

          <p className="mt-3 text-sm text-emerald-100">
            Total historical virtual investment amount
          </p>

        </section>

        {/* Investment statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">

          {statistics.map((stat) => {

            const Icon = stat.icon;

            return (

              <div
                key={stat.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div className={`mb-4 inline-flex rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>

                <p className="text-sm text-slate-500">
                  {stat.name}
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">

                  {loading || error
                    ? "—"
                    : stat.value}

                </h3>

              </div>

            );

          })}

        </section>

        {/* Portfolio heading */}
        <div className="mb-5 flex items-center justify-between gap-3">

          <h2 className="text-xl font-bold text-slate-900">
            Investment Portfolio
          </h2>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

        </div>

        {/* Investment filters */}
        <div className="mb-6 flex flex-wrap gap-2">

          {[
            "all",
            "active",
            "completed",
            "cancelled",
          ].map((status) => (

            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-xl px-4 py-2 text-sm font-medium capitalize transition ${
                filter === status
                  ? "bg-emerald-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >

              {status}

            </button>

          ))}

        </div>

        {/* Loading state */}
        {loading ? (

          <div className="flex flex-col items-center rounded-2xl bg-white py-20">

            <LoaderCircle
              size={36}
              className="animate-spin text-emerald-600"
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading your investments...
            </p>

          </div>

        ) : error ? (

          /* Error state */
          <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">

            <CircleAlert
              size={40}
              className="mx-auto text-red-500"
            />

            <p className="mt-4 text-red-700">
              {error}
            </p>

            <button
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white"
            >
              Try Again
            </button>

            <Link
              href="/login"
              className="mt-4 block text-sm font-medium text-emerald-700"
            >
              Sign in again
            </Link>

          </div>

        ) : filteredInvestments.length === 0 ? (

          /* Empty state */
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">

            <TrendingUp
              size={48}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No investments found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No investment records match this filter.
            </p>

            <Link
              href="/plans"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white"
            >
              Explore Plans
              <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          /* Investment cards */
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredInvestments.map((investment) => {

              const progress =
                calculateProgress(investment);

              const remainingDays =
                calculateRemainingDays(investment);

              return (

                <article
                  key={investment.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >

                  {/* Plan information */}
                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                      <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                        <TrendingUp size={25} />
                      </div>

                      <div>

                        <h3 className="font-bold text-slate-900">
                          {investment.plans?.name ||
                            "Investment Plan"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {investment.duration_days}-day investment
                        </p>

                      </div>

                    </div>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(investment.status)}`}>

                      {investment.status}

                    </span>

                  </div>

                  {/* Investment amount */}
                  <div className="my-6">

                    <p className="text-sm text-slate-500">
                      Invested Amount
                    </p>

                    <h4 className="mt-2 break-words text-3xl font-bold text-slate-900">

                      {formatMoney(investment.amount)}

                    </h4>

                  </div>

                  {/* Investment dates */}
                  <div className="space-y-4 border-y border-slate-100 py-5">

                    <div className="flex justify-between gap-3 text-sm">

                      <span className="flex items-center gap-2 text-slate-500">
                        <CalendarDays size={17} />
                        Start Date
                      </span>

                      <span className="font-medium text-slate-800">
                        {formatDate(investment.start_date)}
                      </span>

                    </div>

                    <div className="flex justify-between gap-3 text-sm">

                      <span className="flex items-center gap-2 text-slate-500">
                        <Clock size={17} />
                        Maturity Date
                      </span>

                      <span className="font-medium text-slate-800">
                        {formatDate(investment.end_date)}
                      </span>

                    </div>

                  </div>

                  {/* Investment progress */}
                  {investment.status === "active" && (

                    <div className="mt-6">

                      <div className="mb-3 flex justify-between text-sm">

                        <span className="text-slate-500">
                          Time Progress
                        </span>

                        <span className="font-semibold text-emerald-600">
                          {progress}%
                        </span>

                      </div>

                      <div
                        role="progressbar"
                        aria-label="Investment time progress"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                      >

                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{
                            width: `${progress}%`,
                          }}
                        />

                      </div>

                      <p className="mt-3 text-xs text-slate-500">

                        {remainingDays > 0
                          ? `${remainingDays} days remaining`
                          : "Maturity date reached. Awaiting processing."}

                      </p>

                    </div>

                  )}

                </article>

              );

            })}

          </section>

        )}

        {/* Demo notice */}
        <p className="mt-10 text-center text-xs text-slate-500">
          InvestFlow is a virtual investment platform
          for demonstration purposes only.
        </p>

      </div>

    </main>
  );
}