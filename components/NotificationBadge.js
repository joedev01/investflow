"use client";

import { useEffect, useState } from "react";

export default function NotificationBadge() {
  // Store the number of unread notifications
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    // Retrieve unread notifications from our API
    async function fetchUnreadCount() {
      try {
        const response = await fetch(
          "/api/notifications",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (controller.signal.aborted) return;

        if (response.ok && result.success) {
          setUnreadCount(
            result.statistics.unreadNotifications ?? 0
          );
        } else {
          setUnreadCount(0);
        }

      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(
            "Notification count error:",
            error
          );
        }
      }
    }

    // Fetch immediately when the dashboard opens
    fetchUnreadCount();

    // Refresh the count every 30 seconds
    const interval = setInterval(
      fetchUnreadCount,
      30000
    );

    // Refresh when the browser window regains focus
    window.addEventListener(
      "focus",
      fetchUnreadCount
    );

    // Clean up when the component closes
    return () => {
      controller.abort();

      clearInterval(interval);

      window.removeEventListener(
        "focus",
        fetchUnreadCount
      );
    };

  }, []);

  // Hide the badge when there are no unread notifications
  if (unreadCount <= 0) {
    return null;
  }

  return (
    <span
      aria-label={`${unreadCount} unread notifications`}
      className="ml-auto flex min-w-6 items-center justify-center rounded-full bg-emerald-500 px-2 py-1 text-xs font-bold text-white"
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  );
}