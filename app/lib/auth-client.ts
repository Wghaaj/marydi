import { createAuthClient } from "better-auth/react";
import { twoFactorClient, inferAdditionalFields, adminClient } from "better-auth/client/plugins";
import type { auth } from "@/app/lib/auth";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    adminClient(),
    twoFactorClient(),
  ],
});