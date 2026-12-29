import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { esPermitido } from "@/lib/permitidos";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      if (profile?.email_verified !== true) return false;
      return esPermitido(profile.email);
    },
  },
});
