"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  User,
  Mail,
  ShieldCheck,
  CalendarDays,
  Save,
  Settings,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  const [account, setAccount] = useState(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve account information
  useEffect(() => {
    const controller = new AbortController();

    async function loadAccount() {
      try {
        const response = await fetch("/api/settings", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load account."
          );
        }

        setAccount(result.account);
        setFullName(result.account.fullName);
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

    loadAccount();

    return () => controller.abort();
  }, [router]);

  // Update account name
  async function handleSave(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (fullName.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update profile."
        );
      }

      setAccount(result.account);
      setFullName(result.account.fullName);
      setSuccess("Your profile has been updated successfully.");

      router.refresh();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Logout
  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out.");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoggingOut(false);
    }
  }

  const dashboardLink =
    account?.role === "admin"
      ? "/admin/dashboard"
      : "/dashboard";

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="mx-auto animate-spin text-emerald-600"
          />

          <p className="mt-4 text-slate-500">
            Loading account settings...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-8">

          <Link
            href={dashboardLink}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <div className="flex items-center gap-4">

            <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600">
              <Settings size={28} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Account Settings
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage your InvestFlow account.
              </p>
            </div>

          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-5 py-8">

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {account && (
          <>
            {/* Profile overview */}
            <section className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-500 p-7 text-white shadow-sm">

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-3xl font-bold">
                  {account.fullName?.charAt(0).toUpperCase() || "U"}
                </div>

                <div>
                  <h2 className="text-2xl font-bold">
                    {account.fullName}
                  </h2>

                  <p className="mt-1 break-all text-emerald-100">
                    {account.email}
                  </p>

                  <span className="mt-3 inline-block rounded-full bg-white/20 px-4 py-1 text-xs font-semibold">
                    {account.role === "admin"
                      ? "Administrator"
                      : "Registered User"}
                  </span>
                </div>

              </div>
            </section>

            {/* Personal information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                  <User size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    Personal Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    View and update your profile.
                  </p>
                </div>

              </div>

              <form
                onSubmit={handleSave}
                className="space-y-5"
              >

                {/* Full name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                    minLength={2}
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Email Address
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <Mail
                      size={20}
                      className="text-slate-400"
                    />

                    <span className="break-all text-slate-600">
                      {account.email}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Email cannot be changed from this form.
                  </p>
                </div>

                {/* Role and registration date */}
                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Account Role
                    </label>

                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                      <ShieldCheck
                        size={20}
                        className="text-emerald-600"
                      />

                      <span className="capitalize">
                        {account.role}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Member Since
                    </label>

                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                      <CalendarDays
                        size={20}
                        className="text-emerald-600"
                      />

                      {new Date(
                        account.createdAt
                      ).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "Africa/Lagos",
                      })}
                    </div>
                  </div>

                </div>

                {/* Save button */}
                <button
                  type="submit"
                  disabled={
                    saving ||
                    fullName.trim() === account.fullName
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {saving ? (
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={20} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </form>
            </section>

            {/* Account security */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <ShieldCheck size={24} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    Account Security
                  </h2>

                  <p className="text-sm text-slate-500">
                    Your authentication is managed by Supabase.
                  </p>
                </div>

              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Never share your password or login credentials
                with anyone.
              </div>

            </section>

            {/* Logout section */}
            <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold">
                Account Session
              </h2>

              <p className="mb-5 mt-1 text-sm text-slate-500">
                Securely sign out of your InvestFlow account.
              </p>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
              >
                {loggingOut ? (
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <LogOut size={20} />
                )}

                {loggingOut ? "Signing out..." : "Logout"}
              </button>

            </section>
          </>
        )}

      </div>
    </main>
  );
}