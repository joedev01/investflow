import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request) {
  try {
    // Initialize Supabase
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

    // Receive the withdrawal amount
    const body = await request.json();
    const amount = body?.amount;

    // Validate the amount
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
            "Enter a valid amount between ₦100 and ₦1,000,000 with no more than two decimal places.",
        },
        { status: 400 }
      );
    }

    // Call the Supabase withdrawal function
    const { data, error } = await supabase.rpc(
      "virtual_withdrawal",
      {
        p_amount: amount,
      }
    );

    // Handle database errors
    if (error) {
      console.error("Withdrawal error:", error);

      if (
        error.message.includes("Insufficient balance")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Insufficient balance or wallet unavailable.",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Unable to complete withdrawal.",
        },
        { status: 500 }
      );
    }

    // Return the successful withdrawal result
    return NextResponse.json(data, { status: 200 });

  } catch (error) {
    console.error("Withdrawal API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}