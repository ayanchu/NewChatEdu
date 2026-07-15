const authOptions = {
    // Your secret key here
    secret: 'say_lalisa_love_me_lalisa_love_me_hey',
    // Your NextAuth URL here
    serverURL: 'https://front.d39fjnjgbjikf2.amplifyapp.com/' // Update this with your actual NextAuth URL
  };
import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";

const prisma = new PrismaClient();

export async function GET() {
    try {
        const session = await getServerSession({ ...authOptions });
        if (!session) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const userEmail = session?.user?.email ?? null;
        const userEmailString = userEmail as string;

        const user = await prisma.user.findUnique({
            where: {
                email: userEmailString
            }
        });

        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const reports = await prisma.report.findMany({
            where: {
                user_id: user.id // Use user's id instead of hardcoded value
            }
        });

        return NextResponse.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        return NextResponse.json({ message: 'Something went wrong..' }, { status: 500 });
    }
}
