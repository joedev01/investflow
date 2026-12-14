"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Users,
  User,
  ShieldCheck,
  Search,
  ArrowLeft,
  Eye,
  X,
  CalendarDays,
  Fingerprint,
  UserRound,
} from "lucide-react";

export default function AdminUsers({
  profiles,
  totalUsers,
}) {
  // Search input state
  const [search, setSearch] = useState("");

  // Account role filter
  const [roleFilter, setRoleFilter] = useState("all");

  // Selected account details
  const [selectedUser, setSelectedUser] = useState(null);

  // Count regular users in the loaded records
  const regularUsers = profiles.filter(
    (profile) => profile.role === "user"
  ).length;

  // Count administrators in the loaded records
  const administrators = profiles.filter(
    (profile) => profile.role === "admin"
  ).length;

  // Search and filter registered accounts
  const filteredUsers = profiles.filter((profile) => {
    const matchesSearch = (profile.full_name || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesRole =
      roleFilter === "all" ||
      profile.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // Format registration dates
  function formatDate(date) {
    if (!date) return "Unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  // Statistics cards
  const statistics = [
    {
      title: "Total Accounts",
      value: totalUsers,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Loaded Regular Users",
      value: regularUsers,
      icon: User,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Loaded Administrators",
      value: administrators,
      icon: ShieldCheck,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* PAGE HEADER */}
      <header className="border-b border-slate-200 bg-white px-4 py-5 sm:px-8">

        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-600 p-3 text-white">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                InvestFlow
              </h1>

              <p className="text-xs text-slate-500">
                Administrator Portal
              </p>
            </div>

          </div>

          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-100"
          >
            <ArrowLeft size={18} />

            <span className="hidden sm:inline">
              Back to Dashboard
            </span>
          </Link>

        </div>

      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-8">

        {/* Welcome section */}
        <section className="rounded-3xl bg-gradient-to-r from-emerald-700 to-emerald-500 p-6 text-white sm:p-10">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-xs font-semibold">
            <Users size={16} />
            USER MANAGEMENT
          </div>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Manage Users
          </h2>

          <p className="mt-3 max-w-xl text-emerald-50">
            View registered accounts, search users and
            monitor account information from your database.
          </p>

        </section>

        {/* STATISTICS */}
        <section className="grid gap-5 sm:grid-cols-3">

          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div className={`mb-4 inline-flex rounded-xl p-3 ${stat.color}`}>
                  <Icon size={25} />
                </div>

                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-3xl font-bold">
                  {stat.value}
                </h3>

              </div>
            );
          })}

        </section>

        {/* REGISTERED USERS TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-5 sm:p-6">

            <h2 className="text-xl font-bold">
              Registered Accounts
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredUsers.length} of {profiles.length}
              {" "}loaded accounts ({totalUsers} total).
            </p>

            {/* Search and filter */}
            <div className="mt-6 flex flex-col gap-4 sm:flex-row">

              {/* Search input */}
              <div className="relative flex-1">

                <Search
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  aria-label="Search users"
                  placeholder="Search by full name..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

              </div>

              {/* Role filter */}
              <select
                aria-label="Filter by account role"
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none focus:border-emerald-500"
              >
                <option value="all">All Roles</option>
                <option value="user">Regular Users</option>
                <option value="admin">Administrators</option>
              </select>

            </div>

          </div>

          {/* Responsive table */}
          <div className="overflow-x-auto">

            <table className="w-full min-w-[700px] text-left">

              <thead className="bg-slate-50 text-sm text-slate-500">

                <tr>
                  <th className="px-6 py-4">
                    Full Name
                  </th>

                  <th className="px-6 py-4">
                    Account Role
                  </th>

                  <th className="px-6 py-4">
                    Registration Date
                  </th>

                  <th className="px-6 py-4">
                    Action
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredUsers.map((profile) => (

                  <tr
                    key={profile.id}
                    className="transition hover:bg-slate-50"
                  >

                    {/* Account name */}
                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                          {profile.full_name
                            ?.charAt(0)
                            .toUpperCase() || "U"}
                        </div>

                        <span className="text-sm font-semibold">
                          {profile.full_name || "Unnamed User"}
                        </span>

                      </div>

                    </td>

                    {/* Account role */}
                    <td className="px-6 py-5">

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          profile.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {profile.role === "admin"
                          ? "Administrator"
                          : "Regular User"}
                      </span>

                    </td>

                    {/* Registration date */}
                    <td className="px-6 py-5 text-sm text-slate-500">
                      {formatDate(profile.created_at)}
                    </td>

                    {/* View account button */}
                    <td className="px-6 py-5">

                      <button
                        onClick={() => setSelectedUser(profile)}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-200"
                      >
                        <Eye size={17} />
                        View Details
                      </button>

                    </td>

                  </tr>

                ))}

                {/* Empty search results */}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-12 text-center"
                    >

                      <Search
                        size={35}
                        className="mx-auto mb-4 text-slate-300"
                      />

                      <h3 className="font-semibold">
                        No users found
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Try a different name or account role.
                      </p>

                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

      {/* ACCOUNT DETAILS MODAL */}
      {selectedUser && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUser(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >

            {/* Modal header */}
            <div className="flex items-center justify-between">

              <h2
                id="account-details-title"
                className="text-xl font-bold"
              >
                Account Details
              </h2>

              <button
                onClick={() => setSelectedUser(null)}
                aria-label="Close account details"
                className="rounded-full bg-slate-100 p-2 transition hover:bg-slate-200"
              >
                <X size={22} />
              </button>

            </div>

            {/* User avatar */}
            <div className="my-6 text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-3xl font-bold text-emerald-700">
                {selectedUser.full_name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>

              <h3 className="mt-4 text-xl font-bold">
                {selectedUser.full_name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                InvestFlow Account
              </p>

            </div>

            {/* Account information */}
            <div className="space-y-4">

              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">

                <UserRound
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <div>
                  <p className="text-xs text-slate-500">
                    Full Name
                  </p>

                  <p className="font-semibold">
                    {selectedUser.full_name}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">

                <ShieldCheck
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <div>
                  <p className="text-xs text-slate-500">
                    Account Role
                  </p>

                  <p className="font-semibold capitalize">
                    {selectedUser.role}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">

                <CalendarDays
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <div>
                  <p className="text-xs text-slate-500">
                    Registration Date
                  </p>

                  <p className="font-semibold">
                    {formatDate(selectedUser.created_at)}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">

                <Fingerprint
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    Account ID
                  </p>

                  <p className="break-all text-sm font-medium">
                    {selectedUser.id}
                  </p>
                </div>

              </div>

            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="mt-6 w-full rounded-xl bg-emerald-600 py-3.5 font-semibold text-white transition hover:bg-emerald-700"
            >
              Close Details
            </button>

          </div>

        </div>

      )}

    </div>
  );
}