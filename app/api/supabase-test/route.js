import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  try {
    // Create our Supabase server client
    const supabase = await createClient();

    // Send a request to Supabase Auth
    const { data, error } = await supabase.auth.getUser();

    // Check for unexpected authentication errors
    if (error && error.name !== "AuthSessionMissingError") {
      throw error;
    }

    // Return the result
    return NextResponse.json({
      success: true,
      message: "Supabase client initialized successfully!",
      authenticated: Boolean(data?.user),
    });

  } catch (error) {
    console.error("Supabase test error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Supabase test failed.",
      },
      { status: 500 }
    );
  }
}