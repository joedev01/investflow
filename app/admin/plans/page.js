"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Plus,
  Pencil,
  TrendingUp,
  Wallet,
  Clock,
  CircleCheck,
  CircleAlert,
  Layers,
  RefreshCw,
  LoaderCircle,
  ShieldCheck,
  Search,
  X,
} from "lucide-react";

// Default form values
const initialForm = {
  name: "",
  description: "",
  minimum_amount: "",
  duration_days: "",
  is_active: true,
};

export default function AdminPlansPage() {
  // Store investment plans
  const [plans, setPlans] = useState([]);
  const [statistics, setStatistics] = useState(null);

  // Loading and feedback states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch plans from Supabase through our API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchPlans() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/admin/plans",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load plans."
          );
        }

        setPlans(result.plans);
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

    fetchPlans();

    return () => controller.abort();

  }, [refreshKey]);

  // Format currency
  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(amount));
  }

  // Open create plan form
  function openCreateForm() {
    setEditingId(null);
    setFormData({ ...initialForm });
    setFormError("");
    setSuccess("");
    setShowForm(true);
  }

  // Open edit plan form
  function openEditForm(plan) {
    setEditingId(plan.id);

    setFormData({
      name: plan.name,
      description: plan.description || "",
      minimum_amount: String(plan.minimum_amount),
      duration_days: String(plan.duration_days),
      is_active: plan.is_active,
    });

    setFormError("");
    setSuccess("");
    setShowForm(true);
  }

  // Close form
  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setFormData({ ...initialForm });
    setFormError("");
  }

  // Handle form input changes
  function handleChange(event) {
    const { name, value, type, checked } =
      event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Create or update an investment plan
  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        minimum_amount: Number(formData.minimum_amount),
        duration_days: Number(formData.duration_days),
        is_active: formData.is_active,
      };

      if (editingId) {
        payload.id = editingId;
      }

      const response = await fetch(
        "/api/admin/plans",
        {
          method: editingId ? "PATCH" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to save plan."
        );
      }

      setSuccess(result.message);
      setShowForm(false);
      setEditingId(null);
      setFormData({ ...initialForm });

      // Retrieve updated plans
      setRefreshKey((previous) => previous + 1);

    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Activate or deactivate a plan
  async function togglePlanStatus(plan) {
    if (saving) return;

    const action = plan.is_active
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${plan.name}?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/admin/plans",
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            id: plan.id,
            is_active: !plan.is_active,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update status."
        );
      }

      setSuccess(
        `${plan.name} ${
          plan.is_active ? "deactivated" : "activated"
        } successfully.`
      );

      setRefreshKey((previous) => previous + 1);

    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Search and filter plans
  const filteredPlans = plans.filter((plan) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      plan.name,
      plan.description,
      plan.minimum_amount,
      plan.duration_days,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    );

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && plan.is_active) ||
      (filter === "inactive" && !plan.is_active);

    return matchesSearch && matchesFilter;
  });

  // Statistics cards
  const cards = [
    {
      title: "Total Plans",
      value: statistics?.totalPlans,
      icon: Layers,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Plans",
      value: statistics?.activePlans,
      icon: CircleCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Inactive Plans",
      value: statistics?.inactivePlans,
      icon: CircleAlert,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-8">

          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Investment Plans Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create and manage InvestFlow investment plans.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openCreateForm}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Plus size={20} />
              Create Plan
            </button>

          </div>

        </div>

      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {/* Success message */}
        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <CircleCheck size={22} />
            {success}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={22} />
            {error}
          </div>
        )}

        {/* Statistics cards */}
        <section className="grid gap-5 sm:grid-cols-3">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={24} />
                </div>

                <p className="text-sm text-slate-500">
                  {card.title}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading
                    ? "Loading..."
                    : error || card.value == null
                      ? "Unavailable"
                      : card.value}
                </h2>

              </div>
            );
          })}

        </section>

        {/* Create and edit form */}
        {showForm && (

          <section className="mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-slate-900">
                {editingId
                  ? "Edit Investment Plan"
                  : "Create Investment Plan"}
              </h2>

              <button
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>

            </div>

            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {formError}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Plan name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Plan Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter investment plan name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Plan description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={1000}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe this investment plan"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {/* Minimum amount */}
                <div>
                  <label
                    htmlFor="minimum_amount"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Minimum Investment (₦)
                  </label>

                  <input
                    id="minimum_amount"
                    name="minimum_amount"
                    type="number"
                    required
                    min="0.01"
                    max="9999999999.99"
                    step="0.01"
                    value={formData.minimum_amount}
                    onChange={handleChange}
                    placeholder="10000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label
                    htmlFor="duration_days"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Duration (Days)
                  </label>

                  <input
                    id="duration_days"
                    name="duration_days"
                    type="number"
                    required
                    min="1"
                    max="3650"
                    step="1"
                    value={formData.duration_days}
                    onChange={handleChange}
                    placeholder="30"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

              </div>

              {/* Plan status */}
              <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">

                <input
                  name="is_active"
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="h-5 w-5 accent-emerald-600"
                />

                <span className="text-sm font-medium text-slate-700">
                  Make this plan active
                </span>

              </label>

              {/* Form buttons */}
              <div className="flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Plan"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>

              </div>

            </form>

          </section>

        )}

        {/* Search and filters */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">

          <div className="flex flex-col gap-4 sm:flex-row">

            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                aria-label="Search plans"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search investment plans..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-500"
              />

            </div>

            <select
              aria-label="Filter plans"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-700"
            >
              <option value="all">All Plans</option>
              <option value="active">Active Plans</option>
              <option value="inactive">Inactive Plans</option>
            </select>

          </div>

        </section>

        {/* Investment plans */}
        {loading ? (

          <div className="flex flex-col items-center gap-4 py-20">

            <LoaderCircle
              size={40}
              className="animate-spin text-emerald-600"
            />

            <p className="text-sm text-slate-500">
              Loading investment plans...
            </p>

          </div>

        ) : error ? (

          <div className="py-16 text-center">

            <p className="text-sm text-red-600">
              Unable to display current plans.
            </p>

            <button
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>

          </div>

        ) : filteredPlans.length === 0 ? (

          <div className="py-20 text-center">

            <Layers
              size={42}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 font-semibold text-slate-900">
              No investment plans found
            </h3>

          </div>

        ) : (

          <section className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredPlans.map((plan) => (

              <div
                key={plan.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                    <TrendingUp size={25} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      plan.is_active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {plan.is_active ? "Active" : "Inactive"}
                  </span>

                </div>

                <h2 className="mt-5 break-words text-xl font-bold text-slate-900">
                  {plan.name}
                </h2>

                <p className="mt-2 break-words text-sm leading-relaxed text-slate-500">
                  {plan.description || "No description provided."}
                </p>

                {/* Minimum amount */}
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

                  <Wallet
                    size={22}
                    className="text-emerald-600"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      Minimum Investment
                    </p>

                    <p className="break-words text-xl font-bold text-slate-900">
                      {formatMoney(plan.minimum_amount)}
                    </p>
                  </div>

                </div>

                {/* Duration */}
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

                  <Clock
                    size={22}
                    className="text-blue-600"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Investment Duration
                    </p>

                    <p className="font-bold text-slate-900">
                      {plan.duration_days} days
                    </p>
                  </div>

                </div>

                {/* Plan actions */}
                <div className="mt-auto pt-6">

                  <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">

                    <button
                      onClick={() => openEditForm(plan)}
                      disabled={saving}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      <Pencil size={16} />
                      Edit Plan
                    </button>

                    <button
                      onClick={() => togglePlanStatus(plan)}
                      disabled={saving}
                      className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                        plan.is_active
                          ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                          : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      }`}
                    >
                      {plan.is_active
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </section>

        )}

        {!loading && !error && (
          <p className="mt-5 text-sm text-slate-500">
            Showing {filteredPlans.length} of{" "}
            {plans.length} investment plans
          </p>
        )}

        {/* Security notice */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">

          <ShieldCheck
            size={24}
            className="shrink-0 text-emerald-600"
          />

          <div>
            <h3 className="font-semibold text-emerald-900">
              Investment Plan Management
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-emerald-800">
              These plans are for demonstration purposes.
              Plans can be activated or deactivated instead
              of being permanently deleted.
            </p>
          </div>

        </div>

      </div>

    </main>
  );
}