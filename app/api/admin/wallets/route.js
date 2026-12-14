import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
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

    // Retrieve all wallet records
    const { data: wallets, error: walletError } =
      await supabase
        .from("wallets")
        .select("*")
        .order("created_at", { ascending: false });

    if (walletError) {
      throw walletError;
    }

    // Retrieve registered user information
    const { data: profiles, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name, role");

    if (profileError) {
      throw profileError;
    }

    // Match each wallet with its owner
    const profileMap = new Map(
      profiles.map((profile) => [
        profile.id,
        profile,
      ])
    );

    const walletRecords = wallets.map((wallet) => ({
      ...wallet,
      user: profileMap.get(wallet.user_id) || null,
    }));

    // Calculate total NGN wallet balance
    const totalBalance = wallets
      .filter((wallet) => wallet.currency === "NGN")
      .reduce(
        (total, wallet) =>
          total + Number(wallet.balance),
        0
      );

    // Count funded wallets
    const fundedWallets = wallets.filter(
      (wallet) => Number(wallet.balance) > 0
    ).length;

    // Count empty wallets
    const emptyWallets = wallets.filter(
      (wallet) => Number(wallet.balance) === 0
    ).length;

    // Return wallet information and statistics
    return NextResponse.json({
      success: true,
      message: "Admin wallets retrieved successfully.",
      statistics: {
        totalBalance,
        totalWallets: wallets.length,
        fundedWallets,
        emptyWallets,
        currency: "NGN",
      },
      wallets: walletRecords,
    });

  } catch (error) {
    console.error("Admin wallets API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve admin wallets.",
      },
      { status: 500 }
    );
  }
}