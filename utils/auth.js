import "server-only";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

// Retrieve the authenticated user and their profile
export async function getAuthenticatedUser() {

  // Initialize Supabase
  const supabase = await createClient();

  // Verify the authenticated user
  const { data, error } = await supabase.auth.getUser();

  const user = data?.user;

  // Redirect visitors who are not authenticated
  if (error || !user) {
    redirect("/login");
  }

  // Retrieve the user's profile from the database
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .eq("id", user.id)
      .single();

  // Handle missing profiles
  if (profileError || !profile) {
    throw new Error("Unable to retrieve account profile.");
  }

  // Return the authenticated user's information
  return {
    id: user.id,
    email: user.email,
    fullName: profile.full_name,
    role: profile.role,
    createdAt: profile.created_at,
  };
}