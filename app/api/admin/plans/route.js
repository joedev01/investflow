import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// ==========================================
// VERIFY ADMINISTRATOR ACCESS
// ==========================================

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      ),
    };
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_admin");

  if (adminError) {
    throw adminError;
  }

  if (isAdmin !== true) {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "Administrator access required.",
        },
        { status: 403 }
      ),
    };
  }

  return { supabase };
}

// ==========================================
// VALIDATE INVESTMENT PLAN DATA
// ==========================================

function validatePlan(body) {
  if (!body || typeof body !== "object") {
    return { error: "Invalid plan data." };
  }

  const name =
    typeof body.name === "string"
      ? body.name.trim()
      : "";

  const description =
    typeof body.description === "string"
      ? body.description.trim()
      : "";

  const minimumAmount = Number(body.minimum_amount);
  const durationDays = Number(body.duration_days);

  if (!name || name.length > 100) {
    return {
      error: "Enter a valid plan name (maximum 100 characters).",
    };
  }

  if (description.length > 1000) {
    return {
      error: "Description must not exceed 1000 characters.",
    };
  }

  if (
    !Number.isFinite(minimumAmount) ||
    minimumAmount <= 0 ||
    minimumAmount > 9999999999.99 ||
    Math.abs(
      minimumAmount * 100 -
      Math.round(minimumAmount * 100)
    ) > 0.0001
  ) {
    return {
      error: "Enter a valid minimum investment amount.",
    };
  }

  if (
    !Number.isInteger(durationDays) ||
    durationDays < 1 ||
    durationDays > 3650
  ) {
    return {
      error: "Duration must be between 1 and 3650 days.",
    };
  }

  if (typeof body.is_active !== "boolean") {
    return {
      error: "Invalid plan status.",
    };
  }

  return {
    plan: {
      name,
      description,
      minimum_amount: minimumAmount,
      duration_days: durationDays,
      is_active: body.is_active,
    },
  };
}

// ==========================================
// GET ALL INVESTMENT PLANS
// ==========================================

export async function GET() {
  try {
    const { supabase, response } = await verifyAdmin();

    if (response) return response;

    const { data: plans, error } = await supabase
      .from("plans")
      .select("*")
      .order("minimum_amount", { ascending: true });

    if (error) throw error;

    const activePlans = plans.filter(
      (plan) => plan.is_active === true
    ).length;

    const inactivePlans = plans.filter(
      (plan) => plan.is_active === false
    ).length;

    return NextResponse.json({
      success: true,
      message: "Admin plans retrieved successfully.",

      statistics: {
        totalPlans: plans.length,
        activePlans,
        inactivePlans,
      },

      plans,
    });

  } catch (error) {
    console.error("Admin plans GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve investment plans.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// CREATE A NEW INVESTMENT PLAN
// ==========================================

export async function POST(request) {
  try {
    const { supabase, response } = await verifyAdmin();

    if (response) return response;

    const body = await request.json().catch(() => null);

    const validation = validatePlan(body);

    if (validation.error) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error,
        },
        { status: 400 }
      );
    }

    const { data: plan, error } = await supabase
      .from("plans")
      .insert(validation.plan)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(
      {
        success: true,
        message: "Investment plan created successfully.",
        plan,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Admin plans POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create investment plan.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// UPDATE AN EXISTING INVESTMENT PLAN
// ==========================================

export async function PATCH(request) {
  try {
    const { supabase, response } = await verifyAdmin();

    if (response) return response;

    const body = await request.json().catch(() => null);

    const id = body?.id;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (typeof id !== "string" || !uuidPattern.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid investment plan ID.",
        },
        { status: 400 }
      );
    }

    let updates;

    // Allow activation or deactivation only
    if (
      Object.keys(body).every(
        (key) => key === "id" || key === "is_active"
      ) &&
      typeof body.is_active === "boolean"
    ) {
      updates = {
        is_active: body.is_active,
      };
    } else {
      // Validate complete plan updates
      const validation = validatePlan(body);

      if (validation.error) {
        return NextResponse.json(
          {
            success: false,
            message: validation.error,
          },
          { status: 400 }
        );
      }

      updates = validation.plan;
    }

    const { data: plan, error } = await supabase
      .from("plans")
      .update(updates)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!plan) {
      return NextResponse.json(
        {
          success: false,
          message: "Investment plan not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Investment plan updated successfully.",
      plan,
    });

  } catch (error) {
    console.error("Admin plans PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update investment plan.",
      },
      { status: 500 }
    );
  }
}