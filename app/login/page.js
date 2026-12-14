"use client";

import { useState } from "react";
import Link from "next/link";

import {
  TrendingUp,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

export default function LoginPage() {
  // Store login information
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Control password visibility
  const [showPassword, setShowPassword] = useState(false);

  // Control loading and error messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Update form information
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  // Handle login submission
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Send login information to our API
      const response = await fetch("/api/auth/login", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      // Read the API response
      const result = await response.json();

      // Check for login errors
      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to sign in."
        );
      }

      // Redirect to the correct dashboard
      const destination =
        result.redirectTo === "/admin/dashboard"
          ? "/admin/dashboard"
          : "/dashboard";

      window.location.replace(destination);

    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  // Reusable input styling
  const inputStyle =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <main className="min-h-screen bg-white">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}
        <section className="relative hidden overflow-hidden bg-emerald-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">

          {/* Decorative background circles */}
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/20" />

          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-emerald-400/20" />

          {/* Logo */}
          <Link
            href="/"
            className="relative z-10 flex items-center gap-3 text-2xl font-bold"
          >
            <TrendingUp size={32} />
            InvestFlow
          </Link>

          {/* Branding content */}
          <div className="relative z-10 max-w-xl">

            <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
              Your future starts with a plan
            </span>

            <h1 className="mt-8 text-5xl font-bold leading-tight xl:text-6xl">
              Welcome Back.
              <span className="block text-emerald-300">
                Keep Moving Forward.
              </span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-emerald-100">
              Sign in to explore investment plans,
              track your virtual portfolio and manage
              your InvestFlow account.
            </p>

            {/* Platform features */}
            <div className="mt-10 space-y-5">

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-300" />
                Personal account management
              </div>

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-300" />
                Investment tracking
              </div>

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-300" />
                Supabase authentication
              </div>

            </div>

          </div>

          <p className="relative z-10 text-sm text-emerald-200">
            InvestFlow — Invest Smart. Think Ahead.
          </p>

        </section>

        {/* RIGHT SIDE - LOGIN FORM */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">

          <div className="mx-auto w-full max-w-md">

            {/* Back to homepage */}
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            {/* Mobile logo */}
            <Link
              href="/"
              className="mb-8 flex items-center gap-2 text-2xl font-bold text-emerald-600 lg:hidden"
            >
              <TrendingUp size={30} />
              InvestFlow
            </Link>

            {/* Login heading */}
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Welcome back
            </h2>

            <p className="mt-3 text-slate-500">
              Sign in to access your InvestFlow account.
            </p>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <CircleAlert size={20} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Login form */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-6"
            >

              {/* Email address */}
              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">

                  <Mail
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    required
                    className={inputStyle}
                  />

                </div>

              </div>

              {/* Password */}
              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className={inputStyle}
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>

                </div>

              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={20} />
                  </>
                )}

              </button>

            </form>

            {/* Registration link */}
            <p className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}

              <Link
                href="/register"
                className="font-semibold text-emerald-600 hover:underline"
              >
                Create Account
              </Link>

            </p>

            {/* Security information */}
            <div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400">

              <ShieldCheck
                size={18}
                className="text-emerald-600"
              />

              Authentication powered by Supabase

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}