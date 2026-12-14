import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function proxy(request) {
  // Create the initial response
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Initialize Supabase server client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        // Read existing authentication cookies
        getAll() {
          return request.cookies.getAll();
        },

        // Update authentication cookies
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(
              name,
              value,
              options
            )
          );
        },
      },
    }
  );

  // Verify the authenticated user directly with Supabase
const {
  data: { user },
  error,
} = await supabase.auth.getUser();

// Temporary debugging information
console.log("Proxy authentication:", {
  authenticated: !!user,
  error: error?.message || null,
});

  // Get the requested page
  const pathname = request.nextUrl.pathname;

  // Identify protected pages
  const isProtectedRoute =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  // Redirect unauthenticated visitors
  if ((error || !user) && isProtectedRoute) {
    const url = request.nextUrl.clone();

    url.pathname = "/login";
    url.search = "";

    const redirectResponse = NextResponse.redirect(url);

    // Preserve authentication cookie updates
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  // Continue to the requested page
  return supabaseResponse;
}

// Determine which requests the proxy handles
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};