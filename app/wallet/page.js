// Import Suspense for loading states
import { Suspense } from "react";

// Wait for an incoming request
import { connection } from "next/server";

// Import redirect for route protection
import { redirect } from "next/navigation";

// Import our Supabase server client
import { createClient } from "@/utils/supabase/server";

// Import the wallet interface
import WalletPage from "@/components/WalletPage";

// Protect the wallet page
async function ProtectedWallet() {
  await connection();

  const supabase = await createClient();

  // Verify the authenticated user
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Redirect visitors who are not logged in
  if (error || !user) {
    redirect("/login");
  }

  // Retrieve the user's profile
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .single();

  // Prevent access if the profile cannot be verified
  if (profileError || !profile) {
    throw new Error("Unable to verify account profile.");
  }

  // Redirect administrators to their dashboard
  if (profile.role === "admin") {
    redirect("/admin/dashboard");
  }

  // Only regular users can access this wallet
  if (profile.role !== "user") {
    redirect("/");
  }

  // Display the wallet interface
  return (
    <WalletPage
      user={{
        id: user.id,
        fullName: profile.full_name,
        email: user.email,
        role: profile.role,
      }}
    />
  );
}

// Main wallet page
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="animate-pulse font-semibold text-emerald-600">
            Loading your wallet...
          </p>
        </div>
      }
    >
      <ProtectedWallet />
    </Suspense>
  );
}