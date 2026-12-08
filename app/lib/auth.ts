import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/app/lib/prisma";
import { admin } from "better-auth/plugins";

function sendAuthEmail(email: string, name: string, subject: string, message: string, actionUrl: string) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_AUTH_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.error("EmailJS authentication email configuration is missing.");
    return;
  }

  void fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: process.env.EMAILJS_PRIVATE_KEY || undefined,
      template_params: {
        email,
        name,
        subject,
        message,
        action_url: actionUrl,
      },
    }),
  }).then(async response => {
    if (!response.ok) console.error("EmailJS error:", await response.text());
  }).catch(error => console.error("EmailJS error:", error));
}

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
      sendAuthEmail(
        user.email,
        user.name,
        "Reset your MaRyDi password",
        "Click the link below to choose a new password:",
        url
      );
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600,

    sendVerificationEmail: async ({ user, url }) => {
      sendAuthEmail(
        user.email,
        user.name,
        "Verify your MaRyDi email",
        "Click the link below to verify your email address:",
        url
      );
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