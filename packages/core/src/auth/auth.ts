import { betterAuth } from "better-auth"
import { captcha, emailOTP } from "better-auth/plugins"
import { LibsqlDialect } from "@libsql/kysely-libsql"
import { guardCodeRequest } from "./guard"

type SendCode = (email: string, code: string) => Promise<void>

export const createAuth = (sendCode: SendCode) =>
  betterAuth({
    database: {
      dialect: new LibsqlDialect({
        url: process.env.TURSO_DATABASE_URL!,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }),
      type: "sqlite",
    },
    baseURL:
      process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL
        ? `https://${process.env.VERCEL_BRANCH_URL}`
        : process.env.BETTER_AUTH_URL,

    user: {
      additionalFields: {
        // input: false stops people making themselves moderators
        role: { type: "string", defaultValue: "member", input: false },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 7 },
    // memory limits do not survive serverless restarts
    rateLimit: { enabled: true, storage: "database" },
    hooks: { before: guardCodeRequest },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 300,
        allowedAttempts: 3,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp }) => sendCode(email, otp),
      }),
      captcha({
        provider: "cloudflare-turnstile",
        secretKey: process.env.TURNSTILE_SECRET!,
        endpoints: ["/email-otp/send-verification-otp"],
      }),
    ],
  })
