import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Detect the preferred locale, redirect / → /{locale}, and set the NEXT_LOCALE
// cookie that the root layout reads to set <html lang>.
export default createMiddleware(routing);

export const config = {
  // Run on everything except API routes, Next.js internals and static files.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
