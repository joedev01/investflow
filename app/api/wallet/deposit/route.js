import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Handle virtual deposit requests
export async function POST(request) {
  try {
    // Create Supabase server client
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

    // Receive the deposit amount
    const body = await request.json();
    const amount = body?.amount;

    // Validate the deposit amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount < 100 ||
      amount > 1000000 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter a valid amount between ₦100 and ₦1,000,000 with at most two decimal places.",
        },
        { status: 400 }
      );
    }

    // Execute our Supabase database function
    const { data, error } = await supabase.rpc(
      "virtual_deposit",
      {
        p_amount: amount,
      }
    );

    // Handle database errors
    if (error) {
      console.error("Virtual deposit error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to complete virtual deposit.",
        },
        { status: 400 }
      );
    }

    // Return successful deposit information
    return NextResponse.json(
      {
        success: true,
        message: "Virtual deposit successful.",
        balance: data.balance,
        reference: data.reference,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Deposit API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}