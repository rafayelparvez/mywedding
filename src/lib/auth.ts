import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins/jwt";
import { DEFAULT_USER_ROLE, isRegistrationRole } from "@/lib/roles";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string);
const db = client.db("mywedding");

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  // Keep cookie caching disabled: Better Auth's cookie cache can embed the
  // full user record (including a profile image URL/data URL) into cookies,
  // which can exceed Node's header limit and cause HTTP 431 responses.
  session: {
    cookieCache: {
      enabled: false,
      strategy: "jwt",
    },
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: DEFAULT_USER_ROLE,
        // Never accepted from request bodies, so `/update-user` cannot
        // escalate an account. Only the create hook below can set it.
        input: false,
      },
      requestedRole: {
        type: "string",
        required: false,
        input: true,
        returned: false,
      },
      // Subscription state is written only by trusted server code (Stripe
      // webhook / admin) and must never be accepted from client input.
      // Mirrors mywedding-server/src/auth/index.js and utils/services.js.
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
        returned: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
        returned: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: false,
      },
      // Mirrors the Express server's Better Auth config (mywedding-server/src/auth/index.js).
      // Both apps write to the same `user` collection; the field name MUST match.
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // never accepted from client bodies; set only via admin block/unblock
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // The public form sends `requestedRole`; only `user` and `vendor` are
        // honoured. Admins must be promoted directly in MongoDB.
        before: async (user) => ({
          data: {
            ...user,
            role: isRegistrationRole(user.requestedRole)
              ? user.requestedRole
              : DEFAULT_USER_ROLE,
          },
        }),
      },
    },
  },
  // JWT plugin for Express API authentication. GET /api/auth/token mints a
  // short-lived signed JWT from the current session for the Bearer header.
  // The plugin's default payload is the whole user document; define minimal
  // claims so large fields (e.g. avatar data URLs) never bloat the header.
  // The backend verifies the token and loads the user by `sub`.
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
  ],
  database: mongodbAdapter(db, {
    client,
  }),
});
