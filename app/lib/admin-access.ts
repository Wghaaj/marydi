export function canManageShop(user?: { role?: string | null; twoFactorEnabled?: boolean | null }) {
  return user?.role === "admin" &&
    (process.env.REQUIRE_ADMIN_2FA !== "true" || user.twoFactorEnabled === true);
}
