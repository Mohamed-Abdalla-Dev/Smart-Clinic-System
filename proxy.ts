import createMiddleware from "next-intl/middleware";
import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./app/i18n/routing";
import { auth } from "./app/lib/auth";

const intlMiddleware = createMiddleware(routing);

export default async function proxy(req: NextRequest) {
  const { nextUrl } = req;
  const isAdminRoute = /^\/(ar|en)?\/?admin(\/|$)/.test(nextUrl.pathname);

  if (isAdminRoute) {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      const locale = nextUrl.pathname.startsWith("/en") ? "en" : "ar";
      return NextResponse.redirect(new URL(`/${locale}/login`, nextUrl));
    }
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
