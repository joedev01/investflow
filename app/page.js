"use client";

// ==========================================
// IMPORTS
// ==========================================

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Wallet,
  ChartNoAxesCombined,
  Smartphone,
  Menu,
  X,
  Sprout,
  Gem,
} from "lucide-react";

// ==========================================
// LANDING PAGE COMPONENT
// ==========================================

export default function Home() {
  // Controls the mobile navigation menu
  const [menuOpen, setMenuOpen] = useState(false);

  // Website features
  const features = [
    {
      icon: ShieldCheck,
      title: "Account Security",
      description:
        "Designed with account protection and privacy in mind.",
    },
    {
      icon: TrendingUp,
      title: "Investment Tracking",
      description:
        "Monitor your investment activity in one place.",
    },
    {
      icon: Wallet,
      title: "Wallet Management",
      description:
        "Keep track of your balance and transactions.",
    },
    {
      icon: Smartphone,
      title: "Easy Access",
      description:
        "Access your dashboard from your preferred device.",
    },
  ];

  // Sample investment plans
  const plans = [
    {
      name: "Starter Plan",
      icon: Sprout,
      amount: "₦10,000",
      duration: "30 Days",
      description: "Explore the basics of investing.",
    },
    {
      name: "Growth Plan",
      icon: ChartNoAxesCombined,
      amount: "₦50,000",
      duration: "60 Days",
      description: "Explore medium-term investment goals.",
    },
    {
      name: "Premium Plan",
      icon: Gem,
      amount: "₦100,000",
      duration: "90 Days",
      description: "Explore longer-term investment goals.",
    },
  ];

  return (
    <main className="min-h-screen bg-white text-slate-900">

      {/* ==========================================
          NAVIGATION BAR
      ========================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          {/* Logo */}

          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-bold"
          >
            <TrendingUp
              size={32}
              className="text-emerald-500"
            />

            <span>
              Invest
              <span className="text-emerald-500">
                Flow
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}

          <div className="hidden items-center gap-8 md:flex">

            <Link href="/" className="hover:text-emerald-600">
              Home
            </Link>

            <a href="#about" className="hover:text-emerald-600">
              About
            </a>

            <a href="#plans" className="hover:text-emerald-600">
              Investment Plans
            </a>

            <a href="#features" className="hover:text-emerald-600">
              Features
            </a>

          </div>

          {/* Desktop Buttons */}

          <div className="hidden items-center gap-4 md:flex">

            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-5 py-2.5 hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-white hover:bg-emerald-600"
            >
              Get Started
            </Link>

          </div>

          {/* Mobile Menu Button */}

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="md:hidden"
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

        </nav>

        {/* Mobile Navigation */}

        {menuOpen && (
          <div className="flex flex-col gap-5 border-t border-slate-200 bg-white px-6 py-6 md:hidden">

            <Link href="/" onClick={() => setMenuOpen(false)}>
              Home
            </Link>

            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>

            <a href="#plans" onClick={() => setMenuOpen(false)}>
              Investment Plans
            </a>

            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>

            <Link href="/login">
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-emerald-500 px-5 py-3 text-center font-semibold text-white"
            >
              Get Started
            </Link>

          </div>
        )}

      </header>

      {/* ==========================================
          HERO SECTION
      ========================================== */}

      <section className="relative flex min-h-[650px] items-center overflow-hidden bg-slate-900">

        {/* Background Photograph */}

        <Image
          src="/images/investor.jpg"
          alt="Professional businessman working on a laptop"
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Background Overlay */}

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/55 to-slate-900/10" />

        {/* Hero Content */}

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24">

          <div className="max-w-2xl">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-sm text-emerald-300">

              <TrendingUp size={18} />

              Build a brighter financial future

            </div>

            <h1 className="text-5xl leading-tight font-bold text-white md:text-7xl">

              Invest Smart.

              <span className="block text-emerald-400">
                Think Ahead.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200">

              Discover a modern way to explore investment
              opportunities, track your financial progress
              and work towards your long-term goals with
              InvestFlow.

            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                href="/register"
                className="inline-flex items-center gap-3 rounded-xl bg-emerald-500 px-7 py-4 font-semibold text-white transition hover:bg-emerald-600"
              >
                Get Started
                <ArrowRight size={20} />
              </Link>

              <a
                href="#about"
                className="rounded-xl border border-white/60 px-7 py-4 font-semibold text-white transition hover:bg-white/15"
              >
                Learn More
              </a>

            </div>

            <p className="mt-6 text-sm text-slate-300">
              Demo platform — no real-money transactions.
            </p>

          </div>

        </div>

      </section>

      {/* ==========================================
          FEATURES SECTION
      ========================================== */}

      <section
        id="features"
        className="scroll-mt-24 border-b border-slate-200 bg-white py-12"
      >

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 sm:grid-cols-2 lg:grid-cols-4">

          {features.map((feature) => (

            <div
              key={feature.title}
              className="flex items-start gap-4"
            >

              <div className="rounded-xl bg-emerald-50 p-4 text-emerald-600">

                <feature.icon size={28} />

              </div>

              <div>

                <h3 className="font-bold">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {feature.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* ==========================================
          ABOUT SECTION
      ========================================== */}

      <section
        id="about"
        className="scroll-mt-24 bg-slate-50 py-24"
      >

        <div className="mx-auto max-w-4xl px-6 text-center">

          <span className="text-sm font-bold tracking-widest text-emerald-600">
            ABOUT INVESTFLOW
          </span>

          <h2 className="mt-4 text-3xl font-bold md:text-5xl">

            A Smarter Way to Explore Your

            <span className="text-emerald-600">
              {" "}Financial Future
            </span>

          </h2>

          <p className="mt-6 text-lg leading-relaxed text-slate-600">

            InvestFlow is a modern investment demonstration
            platform designed to help users explore investment
            plans, manage a virtual wallet and understand
            their financial activity through a simple dashboard.

          </p>

        </div>

      </section>

      {/* ==========================================
          INVESTMENT PLANS SECTION
      ========================================== */}

      <section
        id="plans"
        className="scroll-mt-24 bg-white py-24"
      >

        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-12 text-center">

            <span className="text-sm font-bold tracking-widest text-emerald-600">
              OUR INVESTMENT PLANS
            </span>

            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Choose a Plan That Fits Your Goals
            </h2>

            <p className="mt-4 text-slate-500">
              Explore our sample investment plans.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">

            {plans.map((plan) => (

              <div
                key={plan.name}
                className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >

                <div className="inline-flex rounded-xl bg-emerald-50 p-4 text-emerald-600">

                  <plan.icon size={32} />

                </div>

                <h3 className="mt-6 text-2xl font-bold">
                  {plan.name}
                </h3>

                <p className="mt-3 text-slate-500">
                  {plan.description}
                </p>

                <p className="mt-8 text-4xl font-bold text-emerald-600">
                  {plan.amount}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Sample minimum investment
                </p>

                <div className="my-6 border-t border-slate-200" />

                <div className="flex justify-between">

                  <span className="text-slate-500">
                    Duration
                  </span>

                  <span className="font-semibold">
                    {plan.duration}
                  </span>

                </div>

                <Link
                  href="/register"
                  className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-4 font-semibold text-white transition hover:bg-emerald-600"
                >
                  Get Started
                  <ArrowRight size={18} />
                </Link>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ==========================================
          CALL TO ACTION SECTION
      ========================================== */}

      <section className="bg-emerald-600 px-6 py-20 text-center text-white">

        <h2 className="text-3xl font-bold md:text-5xl">
          Start Your Financial Journey
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-emerald-50">
          Explore InvestFlow and discover a simpler way
          to understand and track investment activity.
        </p>

        <Link
          href="/register"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-emerald-700 transition hover:bg-emerald-50"
        >
          Create an Account
          <ArrowRight size={20} />
        </Link>

      </section>

      {/* ==========================================
          FOOTER
      ========================================== */}

      <footer className="bg-slate-900 px-6 py-12 text-white">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">

          <div>

            <Link
              href="/"
              className="flex items-center gap-2 text-2xl font-bold"
            >

              <TrendingUp className="text-emerald-400" />

              Invest
              <span className="text-emerald-400">
                Flow
              </span>

            </Link>

            <p className="mt-4 text-slate-400">
              Smart investments. Greater possibilities.
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-300">

            <Link href="/">Home</Link>
            <a href="#about">About</a>
            <a href="#plans">Plans</a>
            <Link href="/login">Login</Link>

          </div>

        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-700 pt-6 text-center text-sm text-slate-400">

          © 2026 InvestFlow. All rights reserved.

        </div>

      </footer>

    </main>
  );
}