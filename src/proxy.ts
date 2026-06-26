import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
const isProtectedRoute = createRouteMatcher(["/shipping(.*)", "/payment(.*)"]);

// This middleware protects the shipping and payment routes, ensuring that only authenticated users can access them. If a user tries to access these routes without being authenticated, they will be redirected to the sign-in page provided by Clerk. The matcher function checks if the incoming request URL matches any of the specified protected routes, and if so, it calls the `auth.protect()` method to enforce authentication.
export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
