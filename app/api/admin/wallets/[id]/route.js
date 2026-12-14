import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request, { params }) {
  try {
    // Initialize Supabase server client
    const supabase = await createClient();

    // Verify the logged-in user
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

    // Verify administrator privileges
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

    // Retrieve the wallet ID from the URL
    const { id } = await params;

    // Validate the wallet ID
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!id || !uuidPattern.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid wallet ID.",
        },
        { status: 400 }
      );
    }

    // Retrieve the selected wallet
    const { data: wallet, error: walletError } =
      await supabase
        .from("wallets")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (walletError) {
      throw walletError;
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

    // Retrieve the wallet owner's information
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .eq("id", wallet.user_id)
        .single();

    if (profileError) {
      throw profileError;
    }

    // Retrieve transactions belonging to the wallet owner
    const {
      data: transactions,
      error: transactionError,
    } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", wallet.user_id)
      .order("created_at", { ascending: false });

    if (transactionError) {
      throw transactionError;
    }

    // Select completed transactions only
    const completedTransactions = transactions.filter(
      (transaction) =>
        transaction.status === "completed"
    );

    // Calculate total deposits
    const totalDeposits = completedTransactions
      .filter(
        (transaction) => transaction.type === "deposit"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount),
        0
      );

    // Calculate total withdrawals
    const totalWithdrawals = completedTransactions
      .filter(
        (transaction) =>
          transaction.type === "withdrawal"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount),
        0
      );

    // Calculate total invested amount
    const totalInvestments = completedTransactions
      .filter(
        (transaction) =>
          transaction.type === "investment"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount),
        0
      );

    // Return wallet details and financial statistics
    return NextResponse.json({
      success: true,
      message: "Wallet details retrieved successfully.",

      wallet: {
        ...wallet,
        user: profile,
      },

      statistics: {
        currentBalance: Number(wallet.balance),
        totalDeposits,
        totalWithdrawals,
        totalInvestments,
        totalTransactions: transactions.length,
        completedTransactions:
          completedTransactions.length,
        currency: wallet.currency,
      },

      transactions,
    });

  } catch (error) {
    console.error("Admin wallet details API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve wallet details.",
      },
      { status: 500 }
    );
  }
}