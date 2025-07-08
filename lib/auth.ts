// import 'server-only'
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { emailOTP } from "better-auth/plugins"
import { resend } from "./resend";
import { admin } from "better-auth/plugins/admin";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    baseURL: process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_BASE_URL?.includes('ngrok')
        ? process.env.NEXT_PUBLIC_BASE_URL
        : "http://localhost:3000",
    trustedOrigins: [
        "http://localhost:3000",
        "https://a704-2803-9800-b887-82ee-1c55-bce4-db96-121f.ngrok-free.app"
    ],
    socialProviders: {
        github: {
            clientId: process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_BASE_URL?.includes('ngrok') 
                ? env.AUTH_GITHUB_CLIENT_ID_NGROK 
                : env.AUTH_GITHUB_CLIENT_ID,
            clientSecret: process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_BASE_URL?.includes('ngrok')
                ? env.AUTH_GITHUB_CLIENT_SECRET_NGROK
                : env.AUTH_GITHUB_CLIENT_SECRET,
        },
    },
    plugins: [
        emailOTP({
          async sendVerificationOTP({email, otp}) {
            await resend.emails.send({
              from: "CourseLMS <onboarding@resend.dev>",
              to: [email],
              subject: "CourseLMS - Verify your email",
              html: `<p>Your verification code is: <strong>${otp}</strong></p>`
            })
          }  
        }),
      admin()
    ]
});
