import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Handle login requests
export async function POST(request) {
  try {
    // Receive login information
    const body = await request.json();

    const { email, password } = body ?? {};

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    // Initialize Supabase
    const supabase = await createClient();

    // Authenticate the user
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

    // Handle invalid login credentials
    if (error || !data.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to sign in. Check your email and password.",
        },
        { status: 401 }
      );
    }

    // Retrieve the user's profile from the database
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", data.user.id)
        .single();

    // Handle profile retrieval errors
    if (profileError || !profile) {
      await supabase.auth.signOut();

      return NextResponse.json(
        {
          success: false,
          message: "Unable to retrieve your account profile.",
        },
        { status: 500 }
      );
    }

    // Determine the correct dashboard
    const redirectTo =
      profile.role === "admin"
        ? "/admin/dashboard"
        : "/dashboard";

    // Return successful login response
    return NextResponse.json(
      {
        success: true,
        message: "Login successful!",

        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: profile.full_name,
          role: profile.role,
        },

        redirectTo,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}