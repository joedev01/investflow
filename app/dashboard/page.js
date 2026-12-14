import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/utils/auth";
import UserDashboard from "@/components/UserDashboard";

// Protected dashboard
async function ProtectedDashboard() {

  // Wait for an actual incoming request
  await connection();

  // Retrieve authenticated user
  const user = await getAuthenticatedUser();

  // Redirect administrators
  if (user.role === "admin") {
    redirect("/admin/dashboard");
  }

  // Prevent unauthorized account roles
  if (user.role !== "user") {
    redirect("/");
  }

  // Display the user dashboard
  return <UserDashboard user={user} />;
}

// Main dashboard page
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="animate-pulse font-semibold text-emerald-600">
            Loading your dashboard...
          </p>
        </div>
      }
    >
      <ProtectedDashboard />
    </Suspense>
  );
}