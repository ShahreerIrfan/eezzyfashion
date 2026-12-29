import { auth } from "@/lib/auth";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";
import { StorefrontCurrentUser } from "@/components/storefront/storefront-content";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  let currentUser: StorefrontCurrentUser | null = null;
  try {
    const session = await auth();
    if (session?.user?.id) {
      currentUser = {
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      };
    }
  } catch {
    // Ignore session lookup errors on public checkout
  }

  return <CheckoutClient currentUser={currentUser} />;
}
