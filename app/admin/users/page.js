import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAuthenticatedUser } from "@/utils/auth";
import AdminUsers from "@/components/AdminUsers";

// Protected user management page
async function ProtectedAdminUsers() {
  await connection();

  // Retrieve authenticated account
  const user = await getAuthenticatedUser();

  // Prevent unauthenticated access
  if (!user) {
    redirect("/login");
  }

  // Only administrators can access this page
  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  const supabase = await createClient();

  // Retrieve registered profiles
  const { data: profiles, error, count } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Admin users error:", error.message);

    throw new Error("Unable to retrieve registered users.");
  }

  return (
    <AdminUsers
      profiles={profiles || []}
      totalUsers={count ?? 0}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="animate-pulse font-semibold text-emerald-600">
            Loading registered users...
          </p>
        </div>
      }
    >
      <ProtectedAdminUsers />
    </Suspense>
  );
}