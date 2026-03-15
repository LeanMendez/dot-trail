import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { type Provider } from "next-auth/providers";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";

const providers: Provider[] = [Google];

if (process.env.NODE_ENV !== "production") {
  providers.push(
    Credentials({
      id: "e2e-credentials",
      name: "E2E Test Login",
      credentials: {
        email: { label: "Email", type: "email" },
        secret: { label: "Secret", type: "password" },
      },
      async authorize(credentials) {
        const requiredSecret = process.env.E2E_TEST_SECRET;

        if (!requiredSecret) {
          return null;
        }

        const email = typeof credentials?.email === "string" ? credentials.email.trim().toLowerCase() : "";
        const secret = typeof credentials?.secret === "string" ? credentials.secret : "";

        if (!email || secret !== requiredSecret) {
          return null;
        }

        const name = process.env.E2E_TEST_USER_NAME?.trim() || "E2E Test User";
        const { ensureTestUser } = await import("@/lib/auth/test-utils");
        const user = await ensureTestUser({ email, name });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
  );
}

const authConfig = NextAuth({
  adapter: DrizzleAdapter(db),
  session: {
    strategy: "jwt",
  },
  providers,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
      }

      return session;
    },
  },
});

export const { handlers, auth, signIn, signOut } = authConfig;
