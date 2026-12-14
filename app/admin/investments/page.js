"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Layers,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  Users,
} from "lucide-react";

export default function AdminInvestmentsPage() {

  // Store investment records
  const [investments, setInvestments] = useState([]);

  // Store statistics returned by our API
  const [statistics, setStatistics] = useState({
    totalInvested: 0,
    totalInvestments: 0,
    activeInvestments: 0,
    completedInvestments: 0,
    cancelledInvestments: 0,
  });

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  // Refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  // Format Nigerian naira
  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(amount));
  }

  // Format dates
  function formatDate(date) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    }).format(new Date(date));
  }

  // Retrieve investments from the Admin API
  useEffect(() => {

    const controller = new AbortController();

    async function fetchInvestments() {

      setLoading(true);
      setError("");

      try {

        const response = await fetch(
          "/api/admin/investments",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success ||
          !Array.isArray(result.investments) ||
          !result.statistics
        ) {
          throw new Error(
            result.message ||
              "Unable to retrieve investments."
          );
        }

        // Save records and statistics
        setInvestments(result.investments);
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

    fetchInvestments();

    return () => controller.abort();

  }, [refreshKey]);

  // Search and filter investments
  const filteredInvestments = investments.filter(
    (investment) => {

      const searchTerm =
        search.trim().toLowerCase();

      const investorName =
        investment.investor?.full_name || "";

      const planName =
        investment.plans?.name || "";

      const matchesSearch =
        investorName.toLowerCase().includes(searchTerm) ||
        planName.toLowerCase().includes(searchTerm) ||
        investment.id.toLowerCase().includes(searchTerm) ||
        String(investment.amount).includes(searchTerm);

      const matchesStatus =
        statusFilter === "all" ||
        investment.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  // Status badge colors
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
  const cards = [
    {
      title: "Total Invested",
      value: formatMoney(statistics.totalInvested),
      icon: Wallet,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Total Investments",
      value: statistics.totalInvestments,
      icon: Layers,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Investments",
      value: statistics.activeInvestments,
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed Investments",
      value: statistics.completedInvestments,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Cancelled Investments",
      value: statistics.cancelledInvestments,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (

    <main className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">

          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={20} />
            Admin Dashboard
          </Link>

          <div className="flex items-center gap-2 font-bold text-emerald-700">
            <ShieldCheck size={24} />
            InvestFlow Admin
          </div>

        </div>

      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl font-bold text-slate-900">
              Manage Investments
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor and manage investment activity
              across the platform.
            </p>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >

            <RefreshCw
              size={19}
              className={loading ? "animate-spin" : ""}
            />

            Refresh Data

          </button>

        </div>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

          {cards.map((card) => {

            const Icon = card.icon;

            return (

              <article
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div className={`mb-4 inline-flex rounded-xl p-3 ${card.color}`}>
                  <Icon size={24} />
                </div>

                <p className="text-sm text-slate-500">
                  {card.title}
                </p>

                <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">

                  {loading || error
                    ? "—"
                    : card.value}

                </h2>

              </article>

            );
          })}

        </section>

        {/* Investment management section */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Section heading */}
          <div className="border-b border-slate-200 p-5 sm:p-6">

            <h2 className="text-xl font-bold text-slate-900">
              All Investments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View investment records and investor details.
            </p>

          </div>

          {/* Search and status filter */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row">

            <div className="relative flex-1">

              <Search
                size={20}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search investor, plan or amount..."
                aria-label="Search investments"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-500"
              />

            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter investment status"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >

              <option value="all">
                All Statuses
              </option>

              <option value="active">
                Active
              </option>

              <option value="completed">
                Completed
              </option>

              <option value="cancelled">
                Cancelled
              </option>

            </select>

          </div>

          {/* Loading state */}
          {loading ? (

            <div className="flex flex-col items-center py-20">

              <LoaderCircle
                size={36}
                className="animate-spin text-emerald-600"
              />

              <p className="mt-4 text-sm text-slate-500">
                Loading investments...
              </p>

            </div>

          ) : error ? (

            /* Error state */
            <div className="p-10 text-center">

              <CircleAlert
                size={40}
                className="mx-auto text-red-500"
              />

              <p className="mt-4 font-medium text-red-600">
                {error}
              </p>

              <button
                type="button"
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
            <div className="p-12 text-center">

              <Layers
                size={48}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 font-bold text-slate-900">
                No investments found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No investment records match your search.
              </p>

            </div>

          ) : (

            /* Responsive investment table */
            <div className="overflow-x-auto">

              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-slate-50">

                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">

                    <th className="px-6 py-4">
                      Investor
                    </th>

                    <th className="px-6 py-4">
                      Plan
                    </th>

                    <th className="px-6 py-4">
                      Amount
                    </th>

                    <th className="px-6 py-4">
                      Duration
                    </th>

                    <th className="px-6 py-4">
                      Start Date
                    </th>

                    <th className="px-6 py-4">
                      Maturity Date
                    </th>

                    <th className="px-6 py-4">
                      Status
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredInvestments.map((investment) => (

                    <tr
                      key={investment.id}
                      className="transition hover:bg-slate-50"
                    >

                      {/* Investor */}
                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          <div className="rounded-full bg-emerald-100 p-3 text-emerald-600">
                            <Users size={20} />
                          </div>

                          <div>

                            <p className="whitespace-nowrap text-sm font-semibold text-slate-900">

                              {investment.investor?.full_name ||
                                "Unknown Investor"}

                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Registered user
                            </p>

                          </div>

                        </div>

                      </td>

                      {/* Plan */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm font-medium text-slate-700">

                        {investment.plans?.name ||
                          "Investment Plan"}

                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm font-bold text-slate-900">

                        {formatMoney(investment.amount)}

                      </td>

                      {/* Duration */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">

                        {investment.duration_days} days

                      </td>

                      {/* Start date */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">

                        {formatDate(investment.start_date)}

                      </td>

                      {/* Maturity date */}
                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">

                        {formatDate(investment.end_date)}

                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(investment.status)}`}>

                          {investment.status}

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

              Showing {filteredInvestments.length} of{" "}
              {investments.length} investments

            </div>

          )}

        </section>

        {/* Security notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

          <ShieldCheck
            size={22}
            className="shrink-0 text-emerald-600"
          />

          <p className="text-sm text-emerald-800">
            This page displays virtual investment records.
            Investment status changes and financial
            processing are not enabled yet.
          </p>

        </div>

      </div>

    </main>

  );
}