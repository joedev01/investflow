import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// ==========================================
// GET USER NOTIFICATIONS
// ==========================================

export async function GET() {
  try {
    const supabase = await createClient();

    // Verify logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    // Retrieve latest notifications
    const { data: notifications, error } =
      await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

    if (error) throw error;

    // Count all unread notifications
    const {
      count: unreadCount,
      error: unreadError,
    } = await supabase
      .from("notifications")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (unreadError) throw unreadError;

    // Count all notifications
    const {
      count: totalCount,
      error: countError,
    } = await supabase
      .from("notifications")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", user.id);

    if (countError) throw countError;

    return NextResponse.json({
      success: true,
      message: "Notifications retrieved successfully.",

      statistics: {
        totalNotifications: totalCount ?? 0,
        unreadNotifications: unreadCount ?? 0,
        readNotifications:
          (totalCount ?? 0) - (unreadCount ?? 0),
      },

      notifications,
    });

  } catch (error) {
    console.error("Notifications GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve notifications.",
      },
      { status: 500 }
    );
  }
}


// ==========================================
// MARK NOTIFICATIONS AS READ
// ==========================================

export async function PATCH(request) {
  try {
    const supabase = await createClient();

    // Verify logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // MARK ALL NOTIFICATIONS AS READ
    // ==========================================

    if (body.markAll === true) {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: "All notifications marked as read.",
      });
    }

    // ==========================================
    // MARK ONE NOTIFICATION AS READ
    // ==========================================

    const notificationId = body.id;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof notificationId !== "string" ||
      !uuidPattern.test(notificationId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notification ID.",
        },
        { status: 400 }
      );
    }

    const { data: notification, error } =
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId)
        .eq("user_id", user.id)
        .select()
        .maybeSingle();

    if (error) throw error;

    if (!notification) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });

  } catch (error) {
    console.error("Notifications PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update notifications.",
      },
      { status: 500 }
    );
  }
}