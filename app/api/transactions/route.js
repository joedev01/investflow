import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Retrieve the logged-in user's transactions
export async function GET() {
  try {
    // Initialize Supabase
    const supabase = await createClient();

    // Verify the logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    // Prevent unauthorized access
    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    // Retrieve transactions belonging to this user
    const { data: transactions, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    // Handle database errors
    if (error) {
      throw error;
    }

    // Return transaction records
    return NextResponse.json(
      {
        success: true,
        message: "Transactions retrieved successfully.",
        total: transactions.length,
        transactions: transactions,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Transactions API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve transactions.",
      },
      { status: 500 }
    );
  }
}