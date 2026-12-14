import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Retrieve the authenticated user's wallet
export async function GET() {
  try {
    // Initialize Supabase
    const supabase = await createClient();

    // Verify the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    // Prevent unauthorized access
    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to access your wallet.",
        },
        { status: 401 }
      );
    }

    // Retrieve the user's wallet from Supabase
    const { data: wallet, error } = await supabase
      .from("wallets")
      .select(
        "id, user_id, balance, currency, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .maybeSingle();

    // Handle database errors
    if (error) {
      console.error("Wallet database error:", error.message);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to retrieve your wallet.",
        },
        { status: 500 }
      );
    }

    // Check whether the wallet exists
    if (!wallet) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet not found.",
        },
        { status: 404 }
      );
    }

    // Return wallet information
    return NextResponse.json(
      {
        success: true,
        message: "Wallet retrieved successfully.",
        wallet: wallet,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    console.error("Wallet API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}