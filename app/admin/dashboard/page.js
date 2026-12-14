import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAuthenticatedUser } from "@/utils/auth";
import AdminDashboard from "@/components/AdminDashboard";

// Protected administrator dashboard
async function ProtectedAdminDashboard() {
  // Prevent prerendering authentication errors
  await connection();

  // Retrieve the authenticated account
  const user = await getAuthenticatedUser();

  // Prevent unauthenticated access
  if (!user) {
    redirect("/login");
  }

  // Prevent regular users from accessing this page
  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  // Initialize Supabase
  const supabase = await createClient();

  // Retrieve recently registered profiles
  const { data: profiles, error, count } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .limit(10);

  // Handle database errors
  if (error) {
    console.error("Admin profiles error:", error.message);

    throw new Error("Unable to retrieve registered users.");
  }

  // Display the administrator dashboard
  return (
    <AdminDashboard
      user={user}
      profiles={profiles || []}
      totalUsers={count ?? 0}
    />
  );
}

// Main administrator page
export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="animate-pulse font-semibold text-emerald-600">
            Loading administrator dashboard...
          </p>
        </div>
      }
    >
      <ProtectedAdminDashboard />
    </Suspense>
  );
}