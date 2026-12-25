import { after } from "next/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/app/lib/prisma";
import { admin, twoFactor } from "better-auth/plugins";

import { sendMail } from "./mail";

// The shop only uses the role field. Account administration APIs are unused.
const roles = admin();

export const auth = betterAuth({
  disabledPaths: Object.values(roles.endpoints).map(endpoint => endpoint.path),
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 3 },
      "/send-verification-email": { window: 60, max: 3 },
    },
  },

  trustedOrigins: [
    "https://marydicandles.co.uk",
    "https://marydi.vercel.app",
  ],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    autoSignIn: false,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,

    sendResetPassword: async ({ user, url }) => {
      after(() => sendMail({
        kind: "reset",
        recipient: { email: user.email },
        subject: "Reset your MaRyDi password",
        body: `Hi ${user.name || "there"},\n\nUse the button below to choose a new password.`,
        action: { label: "Reset your MaRyDi password", url },
      }).catch(() => {
        // sendMail logs a sanitised error without exposing account existence.
      }));
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600,

    sendVerificationEmail: async ({ user, url }) => {
      after(() => sendMail({
        kind: "verification",
        recipient: { email: user.email },
        subject: "Verify your MaRyDi email",
        body: `Hi ${user.name || "there"},\n\nPlease confirm your email address to finish setting up your account.`,
        action: { label: "Verify your MaRyDi email", url },
      }).catch(() => {
        // sendMail logs a sanitised error without exposing account existence.
      }));
    },
  },

  user: {
    modelName: "customer",
    additionalFields: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: true },
      phone: { type: "string", required: false },
    },
  },

  plugins: [
    roles,
    twoFactor({ issuer: "MaRyDi Candles" }),
  ],

  advanced: {
    database: {
      generateId: "serial",
    },
  },
});