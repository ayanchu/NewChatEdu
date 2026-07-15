import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { compare } from "bcrypt";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "./db";
import { User as NextAuthUser, Session as NextAuthSession } from "next-auth";
interface ExtendedUser extends NextAuthUser {
    role: string;
    username: string;
}

interface ExtendedSession extends NextAuthSession {
    user: ExtendedUser;
}

declare module "next-auth" {
    interface Session {
        user: ExtendedUser;
    }

    interface User {
        role: string;
        username: string;
    }
}


const secret = 'say_lalisa_love_me_lalisa_love_me_hey';

export const authOptions: NextAuthOptions = {
    pages: {
        signIn: '/auth/sign-in'
    },
    adapter: PrismaAdapter(db),
    session: {
        strategy: 'jwt'
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "jsmith@gmail.com" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const existingUser = await db.user.findUnique({
                    where: { email: credentials?.email }
                });

                if (!existingUser || !(await compare(credentials.password, existingUser.password))) {
                    return null;
                }

                return {
                    id: existingUser.id + '',
                    username: existingUser.username,
                    email: existingUser.email,
                    role: existingUser.role,
                };
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            console.log("JWT callback", user);
            if (user) {
                token.role = user.role;  // Ensure that role is added to the token
                token.username = user.username;  // Ensure that username is added to the token
            }
            return token;
        },
        async session({ session, user, token }) {
            console.log("Session callback", token);
            return {
                ...session,
                user: {
                    ...session.user,
                    id: token.sub,
                    role: token.role,
                    username: token.username
                }
            };
        },
    },
    // Add the secret key here
    secret: secret
};

export default authOptions;
