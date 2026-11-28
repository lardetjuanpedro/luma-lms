import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/auth/session";

// Post-auth callback fallback: the primary flow handles routing inside
// <SignInForm/>, but this page makes the redirect server-authoritative for any
// deep link or OAuth redirect that lands here after the session cookie is set.
export default async function CallbackPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect({ href: "/signin", locale });
  }
  redirect({ href: `/${session.role}`, locale });
}
