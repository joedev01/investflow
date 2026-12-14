import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// ==========================================
// ADMIN API: RETRIEVE ALL INVESTMENTS
// ==========================================

export async function GET() {
  try {
    const supabase = await createClient();

    // 1. Check whether the user is authenticated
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

    // 2. Retrieve the logged-in user's profile
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .single();

    // 3. Verify administrator privileges
    if (
      profileError ||
      !profile ||
      profile.role !== "admin"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator access required.",
        },
        { status: 403 }
      );
    }

    // 4. Retrieve all investment records
    const { data: investments, error: investmentsError } =
      await supabase
        .from("investments")
        .select(`
          id,
          user_id,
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
        .order("created_at", {
          ascending: false,
        });

    if (investmentsError) {
      throw investmentsError;
    }

    // 5. Retrieve registered user profiles
    const { data: profiles, error: profilesError } =
      await supabase
        .from("profiles")
        .select("id, full_name");

    if (profilesError) {
      throw profilesError;
    }

    // 6. Create a lookup for user profiles
    const profileMap = new Map(
      profiles.map((profile) => [
        profile.id,
        profile,
      ])
    );

    // 7. Attach investor information
    const investmentRecords = investments.map(
      (investment) => ({
        ...investment,
        investor:
          profileMap.get(investment.user_id) || null,
      })
    );

    // 8. Calculate total invested amount
    const totalInvested = investments.reduce(
      (total, investment) =>
        total + Number(investment.amount),
      0
    );

    // 9. Calculate investment statistics
    const statistics = {
      totalInvested,

      totalInvestments: investments.length,

      activeInvestments: investments.filter(
        (investment) =>
          investment.status === "active"
      ).length,

      completedInvestments: investments.filter(
        (investment) =>
          investment.status === "completed"
      ).length,

      cancelledInvestments: investments.filter(
        (investment) =>
          investment.status === "cancelled"
      ).length,
    };

    // 10. Return investment records and statistics
    return NextResponse.json(
      {
        success: true,
        message:
          "Admin investments retrieved successfully.",
        statistics,
        investments: investmentRecords,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error(
      "Admin investments API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve investments.",
      },
      { status: 500 }
    );
  }
}