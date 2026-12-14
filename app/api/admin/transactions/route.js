import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Verify that the user is authenticated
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

    // Verify administrator permissions
    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError) {
      throw adminError;
    }

    if (isAdmin !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator access required.",
        },
        { status: 403 }
      );
    }

    // Retrieve all transaction records
    const { data: transactions, error } =
      await supabase
        .from("transactions")
        .select("*")
        .order("created_at", {
          ascending: false,
        });

    if (error) {
      throw error;
    }

    // Retrieve registered user profiles
    const { data: profiles, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name");

    if (profileError) {
      throw profileError;
    }

    // Match transactions with their owners
    const profileMap = new Map(
      profiles.map((profile) => [
        profile.id,
        profile,
      ])
    );

    const transactionRecords = transactions.map(
      (transaction) => ({
        ...transaction,
        user: profileMap.get(transaction.user_id) || null,
      })
    );

    // Calculate completed transaction totals
    const completed = transactions.filter(
      (transaction) =>
        transaction.status === "completed"
    );

    const totalDeposits = completed
      .filter((item) => item.type === "deposit")
      .reduce(
        (total, item) => total + Number(item.amount),
        0
      );

    const totalWithdrawals = completed
      .filter((item) => item.type === "withdrawal")
      .reduce(
        (total, item) => total + Number(item.amount),
        0
      );

    const totalInvestments = completed
      .filter((item) => item.type === "investment")
      .reduce(
        (total, item) => total + Number(item.amount),
        0
      );

    // Return statistics and transaction records
    return NextResponse.json({
      success: true,
      message: "Admin transactions retrieved successfully.",

      statistics: {
        totalDeposits,
        totalWithdrawals,
        totalInvestments,
        totalTransactions: transactions.length,
      },

      transactions: transactionRecords,
    });

  } catch (error) {
    console.error("Admin transactions API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve admin transactions.",
      },
      { status: 500 }
    );
  }
}