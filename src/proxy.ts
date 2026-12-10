import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 renamed Middleware to Proxy. next-intl's handler negotiates the locale
// (URL prefix → KT_LOCALE cookie → Accept-Language) and redirects "/" to "/{locale}".
export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|geojson|images|icons|.*\\..*).*)",
};
