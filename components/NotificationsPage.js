"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCheck,
  CircleCheck,
  Wallet,
  ArrowUpRight,
  TrendingUp,
  UserPlus,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  ShieldCheck,
} from "lucide-react";

// Notification icons and colors
const notificationStyles = {
  deposit: {
    icon: Wallet,
    color: "bg-emerald-100 text-emerald-600",
  },

  withdrawal: {
    icon: ArrowUpRight,
    color: "bg-orange-100 text-orange-600",
  },

  investment: {
    icon: TrendingUp,
    color: "bg-purple-100 text-purple-600",
  },

  registration: {
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600",
  },

  system: {
    icon: ShieldCheck,
    color: "bg-slate-100 text-slate-600",
  },

  info: {
    icon: Bell,
    color: "bg-blue-100 text-blue-600",
  },
};

export default function NotificationsPage({
  isAdmin = false,
}) {
  // Store notifications and statistics
  const [notifications, setNotifications] = useState([]);
  const [statistics, setStatistics] = useState(null);

  // Loading and feedback states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [updateError, setUpdateError] = useState("");

  // Filter and refresh states
  const [filter, setFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch notifications from our API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchNotifications() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/notifications",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Unable to retrieve notifications."
          );
        }

        setNotifications(result.notifications);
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

    fetchNotifications();

    return () => controller.abort();

  }, [refreshKey]);

  // Mark one or all notifications as read
  async function markAsRead(id = null) {
    if (updating) return;

    setUpdating(true);
    setUpdateError("");

    try {
      const response = await fetch(
        "/api/notifications",
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(
            id ? { id } : { markAll: true }
          ),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Unable to update notifications."
        );
      }

      // Retrieve updated notifications
      setRefreshKey((previous) => previous + 1);

    } catch (error) {
      setUpdateError(error.message);
    } finally {
      setUpdating(false);
    }
  }

  // Format notification date
  function formatDate(date) {
    return new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    }).format(new Date(date));
  }

  // Filter notifications
  const filteredNotifications = notifications.filter(
    (notification) => {
      if (filter === "unread") {
        return !notification.is_read;
      }

      if (filter === "read") {
        return notification.is_read;
      }

      return true;
    }
  );

  // Statistics cards
  const cards = [
    {
      title: "Total Notifications",
      value: statistics?.totalNotifications,
      icon: Bell,
      color: "bg-blue-100 text-blue-600",
    },

    {
      title: "Unread Notifications",
      value: statistics?.unreadNotifications,
      icon: BellRing,
      color: "bg-orange-100 text-orange-600",
    },

    {
      title: "Read Notifications",
      value: statistics?.readNotifications,
      icon: CircleCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-8">

          <div>

            <Link
              href={
                isAdmin
                  ? "/admin/dashboard"
                  : "/dashboard"
              }
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              {isAdmin
                ? "Admin Notifications"
                : "Notifications"}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? "Stay updated with platform activities."
                : "Stay updated with your account activities."}
            </p>

          </div>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            disabled={loading || updating}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {/* Error messages */}
        {(error || updateError) && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={22} />

            {error || updateError}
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

        {/* Notification overview */}
        <section className="mt-7 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 p-7 text-white">

          <BellRing size={32} />

          <h2 className="mt-4 text-2xl font-bold">
            Stay informed
          </h2>

          <p className="mt-2 text-sm text-emerald-50">
            Receive updates about registrations,
            virtual transactions and investment activities.
          </p>

        </section>

        {/* Notifications container */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Notification header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">

            <div>

              <h2 className="text-xl font-bold text-slate-900">
                All Notifications
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your latest notifications.
              </p>

            </div>

            <button
              onClick={() => markAsRead()}
              disabled={
                updating ||
                loading ||
                !!error ||
                !statistics?.unreadNotifications
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
            >
              <CheckCheck size={20} />

              {updating
                ? "Updating..."
                : "Mark all as read"}
            </button>

          </div>

          {/* Filter buttons */}
          <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">

            {["all", "unread", "read"].map((item) => (

              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold capitalize transition ${
                  filter === item
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item}
              </button>

            ))}

          </div>

          {/* Loading state */}
          {loading ? (

            <div className="flex flex-col items-center gap-4 py-16">

              <LoaderCircle
                size={36}
                className="animate-spin text-emerald-600"
              />

              <p className="text-sm text-slate-500">
                Loading notifications...
              </p>

            </div>

          ) : error ? (

            <div className="p-10 text-center text-sm text-red-600">
              Unable to display notifications.
              Please refresh the page.
            </div>

          ) : filteredNotifications.length === 0 ? (

            /* Empty state */
            <div className="px-5 py-16 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">

                <Bell
                  size={30}
                  className="text-slate-400"
                />

              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                No notifications found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No notifications match this filter
                among your latest records.
              </p>

            </div>

          ) : (

            /* Notification list */
            <div className="divide-y divide-slate-100">

              {filteredNotifications.map((notification) => {

                const style =
                  notificationStyles[notification.type] ||
                  notificationStyles.info;

                const Icon = style.icon;

                return (

                  <div
                    key={notification.id}
                    className={`flex flex-col gap-4 p-5 transition sm:flex-row sm:items-start sm:p-6 ${
                      notification.is_read
                        ? "bg-white"
                        : "bg-emerald-50/50"
                    }`}
                  >

                    {/* Notification icon */}
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.color}`}
                    >
                      <Icon size={24} />
                    </div>

                    {/* Notification content */}
                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-3">

                        <h3 className="break-words font-bold text-slate-900">
                          {notification.title}
                        </h3>

                        {!notification.is_read && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                            New
                          </span>
                        )}

                      </div>

                      <p className="mt-2 break-words text-sm leading-relaxed text-slate-600">
                        {notification.message}
                      </p>

                      <p className="mt-3 text-xs text-slate-400">
                        {formatDate(
                          notification.created_at
                        )}
                      </p>

                    </div>

                    {/* Mark as read button */}
                    {!notification.is_read ? (

                      <button
                        onClick={() =>
                          markAsRead(notification.id)
                        }
                        disabled={updating || loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                      >
                        <CircleCheck size={16} />

                        Mark as read
                      </button>

                    ) : (

                      <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">

                        <CheckCheck size={17} />

                        Read

                      </span>

                    )}

                  </div>

                );
              })}

            </div>

          )}

          {/* Notification footer */}
          {!loading && !error && (
            <div className="border-t border-slate-100 p-5 text-sm text-slate-500">

              Showing {filteredNotifications.length} of{" "}
              {statistics?.totalNotifications ?? 0} notifications

            </div>
          )}

        </section>

        {/* Security notice */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">

          <ShieldCheck
            size={24}
            className="shrink-0 text-emerald-600"
          />

          <div>

            <h3 className="font-semibold text-emerald-900">
              Private Notifications
            </h3>

            <p className="mt-1 text-sm text-emerald-800">
              Notifications are linked to your account.
              Virtual transaction alerts do not represent
              real-money payments.
            </p>

          </div>

        </div>

      </div>

    </main>
  );
}