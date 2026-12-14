"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  TrendingUp,
  Clock,
  Wallet,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

export default function PlansPage() {
  // Store investment plans from our database
  const [plans, setPlans] = useState([]);

  // Track loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve plans when the page opens
  useEffect(() => {
    async function fetchPlans() {
      try {
        // Send a GET request to our API
        const response = await fetch("/api/plans");

        // Convert the response into JavaScript data
        const result = await response.json();

        // Check whether the request succeeded
        if (!response.ok || !result.success) {
          throw new Error("Unable to retrieve plans");
        }

        // Store the plans in our state
        setPlans(result.plans);

      } catch (error) {
        setError(error.message);

      } finally {
        setLoading(false);
      }
    }

    fetchPlans();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-emerald-600"
          >
            <TrendingUp size={28} />
            InvestFlow
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

        </div>
      </header>

      {/* Page heading */}
      <section className="mx-auto max-w-7xl px-6 py-16">

        <div className="mb-12 text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            Investment Opportunities
          </span>

          <h1 className="mt-6 text-4xl font-bold text-slate-900 md:text-5xl">
            Choose Your Investment Plan
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-500">
            Explore our demonstration investment plans
            and discover the options available to you.
          </p>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center gap-3 py-16 text-emerald-600">
            <LoaderCircle className="animate-spin" />
            Loading investment plans...
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="rounded-xl bg-red-100 p-5 text-center text-red-700">
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && plans.length === 0 && (
          <p className="text-center text-slate-500">
            No investment plans are currently available.
          </p>
        )}

        {/* Investment cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

          {plans.map((plan) => (
            <article
              key={plan.id}
              className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
            >

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <TrendingUp size={28} />
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                {plan.name}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                {plan.description}
              </p>

              <div className="my-8">
                <p className="text-sm text-slate-500">
                  Minimum investment
                </p>

                <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                  ₦{Number(plan.minimum_amount).toLocaleString("en-NG")}
                </h3>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-6">

                <div className="flex items-center gap-3 text-slate-600">
                  <Clock size={20} className="text-emerald-600" />
                  {plan.duration_days} Days
                </div>

                <div className="flex items-center gap-3 text-slate-600">
                  <Wallet size={20} className="text-emerald-600" />
                  Demo Investment Plan
                </div>

              </div>

              <Link
  href={`/investments/create?planId=${plan.id}`}
  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white transition hover:bg-emerald-500"
>
  Invest Now
  <ArrowRight size={20} />
</Link>

            </article>
          ))}

        </div>

      </section>

    </main>
  );
}