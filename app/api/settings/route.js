import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// ==========================================
// GET ACCOUNT INFORMATION
// ==========================================

export async function GET() {
  try {
    const supabase = await createClient();

    // Check if the user is authenticated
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

    // Retrieve the user's profile
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .eq("id", user.id)
      .single();

    if (error) {
      throw error;
    }

    // Return account information
    return NextResponse.json({
      success: true,
      message: "Account information retrieved successfully.",
      account: {
        id: profile.id,
        fullName: profile.full_name,
        email: user.email,
        role: profile.role,
        createdAt: profile.created_at,
      },
    });
  } catch (error) {
    console.error("Settings API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve account information.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// UPDATE ACCOUNT INFORMATION
// ==========================================

export async function PATCH(request) {
  try {
    const supabase = await createClient();

    // Verify the authenticated user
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

    // Receive the new full name
    const body = await request.json();
    const fullName = body?.fullName;

    // Validate the full name
    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name must contain 2 to 100 characters.",
        },
        { status: 400 }
      );
    }

    // Update only the authenticated user's name
    const { data: profile, error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
      })
      .eq("id", user.id)
      .select("id, full_name, role, created_at")
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      account: {
        id: profile.id,
        fullName: profile.full_name,
        email: user.email,
        role: profile.role,
        createdAt: profile.created_at,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update profile.",
      },
      { status: 500 }
    );
  }
}