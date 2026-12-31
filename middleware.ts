import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/about',
  '/membership',
  // Anyone can browse events; RSVPing needs an account (checked in the action).
  '/events(.*)',
  '/shop(.*)',
  '/signin(.*)',
  '/signup(.*)',
  '/api/webhooks(.*)',
  // Approval-email confirm links work without logging in; the signed token
  // in the URL is the authorisation.
  '/confirm(.*)',
  // Same for the payment link in paid-event approval emails.
  '/pay(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
