import { after } from "next/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/app/lib/prisma";
import { admin } from "better-auth/plugins";

import { sendMail } from "./mail";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  trustedOrigins: [
    "https://marydicandles.co.uk",
    "https://marydi.vercel.app",
  ],

  emailAndPassword: {
    enabled: true,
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
    admin(),
  ],

  advanced: {
    database: {
      generateId: "serial",
    },
  },
});