import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Handle email confirmation requests
export async function GET(request) {
  // Read information from the confirmation URL
  const { searchParams } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  // Check whether the confirmation details are valid
  if (tokenHash && type === "email") {
    const supabase = await createClient();

    // Verify the user's email with Supabase
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "email",
    });

    // Redirect after successful verification
    if (!error) {
      return NextResponse.redirect(
        new URL("/?verified=true", request.url)
      );
    }
  }

  // Redirect if verification fails
  return NextResponse.redirect(
    new URL("/register?error=verification_failed", request.url)
  );
}