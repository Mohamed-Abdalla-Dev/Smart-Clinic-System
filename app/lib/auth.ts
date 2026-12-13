import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/app/db/index";
import * as schema from "@/app/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      nameAr: {
        type: "string",
        required: false,
        defaultValue: "مدير العيادة",
      },
      nameEn: {
        type: "string",
        required: false,
        defaultValue: "Clinic Admin",
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "staff",
      },
    },
  },
  plugins: [nextCookies()],
});
