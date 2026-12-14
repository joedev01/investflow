import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Handle logout requests
export async function POST() {
  try {
    // Initialize Supabase
    const supabase = await createClient();

    // Sign out of the current session
    const { error } = await supabase.auth.signOut({
      scope: "local",
    });

    // Handle logout errors
    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to log out. Please try again.",
        },
        { status: 500 }
      );
    }

    // Return a successful response
    return NextResponse.json(
      {
        success: true,
        message: "Logout successful!",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Logout API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}