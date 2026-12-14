import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Handle user registration
export async function POST(request) {
  try {
    // Receive information from the registration form
    const body = await request.json();

    const { fullName, email, password } = body;

    // Validate the required fields
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required.",
        },
        { status: 400 }
      );
    }

    // Validate email address
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    // Initialize Supabase
    const supabase = await createClient();

    // Register the user with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,

      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    // Handle registration errors
    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to register. Please check your details or try again later.",
        },
        { status: 400 }
      );
    }

    // Return registration response
    return NextResponse.json(
      {
        success: true,
        message: data.session
          ? "Registration successful."
          : "Check your email for a confirmation link if registration is available.",
        requiresVerification: !data.session,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}