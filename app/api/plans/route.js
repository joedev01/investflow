import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Retrieve investment plans from Supabase
export async function GET() {
  try {
    // Connect to Supabase
    const supabase = await createClient();

    // Retrieve active investment plans
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .eq("is_active", true)
      .order("minimum_amount", { ascending: true });

    // Check for database errors
    if (error) {
      throw error;
    }

    // Return investment plans
    return NextResponse.json({
      success: true,
      message: "Investment plans retrieved successfully",
      total: data.length,
      plans: data,
    });

  } catch (error) {
    console.error("Plans API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve investment plans",
      },
      { status: 500 }
    );
  }
}