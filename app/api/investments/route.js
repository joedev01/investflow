import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// ==========================================
// POST: CREATE A NEW INVESTMENT
// ==========================================

export async function POST(request) {
  try {
    const supabase = await createClient();

    // Check user authentication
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

    // Receive investment information
    const body = await request.json();
    const { planId, amount } = body ?? {};

    // Validate the investment plan ID
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof planId !== "string" ||
      !uuidPattern.test(planId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid investment plan.",
        },
        { status: 400 }
      );
    }

    // Validate the investment amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount < 100 ||
      amount > 1000000 ||
      Math.abs(
        amount * 100 - Math.round(amount * 100)
      ) > 0.000001
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid investment amount.",
        },
        { status: 400 }
      );
    }

    // Execute the Supabase investment function
    const { data, error } = await supabase.rpc(
      "create_investment",
      {
        p_plan_id: planId,
        p_amount: amount,
      }
    );

    // Handle database errors
    if (error) {
      console.error("Investment creation error:", error);

      const allowedErrors = [
        "Insufficient wallet balance",
        "Investment plan is unavailable",
        "Amount is below the minimum investment requirement",
        "Invalid investment amount",
      ];

      const knownError = allowedErrors.find(
        (message) => error.message.includes(message)
      );

      if (knownError) {
        return NextResponse.json(
          {
            success: false,
            message: knownError,
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Unable to create investment.",
        },
        { status: 500 }
      );
    }

    // Return successful investment information
    return NextResponse.json(data, {
      status: 201,
    });

  } catch (error) {
    console.error("Investment API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}


// ==========================================
// GET: RETRIEVE USER INVESTMENTS
// ==========================================

export async function GET() {
  try {
    const supabase = await createClient();

    // Check user authentication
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

    // Retrieve investments belonging to this user
    const { data, error } = await supabase
      .from("investments")
      .select(`
        id,
        plan_id,
        amount,
        duration_days,
        status,
        start_date,
        end_date,
        created_at,
        plans (
          name,
          description,
          minimum_amount
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", {
        ascending: false,
      });

    // Handle database errors
    if (error) {
      console.error("Retrieve investments error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to retrieve investments.",
        },
        { status: 500 }
      );
    }

    // Return user investments
    return NextResponse.json(
      {
        success: true,
        message: "Investments retrieved successfully.",
        total: data.length,
        investments: data,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Investment retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}