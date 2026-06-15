import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEFAULT_RESUME, type ResumeContent } from "@/lib/constants";

export async function GET() {
  try {
    let profile = await prisma.resumeProfile.findFirst();
    if (!profile) {
      profile = await prisma.resumeProfile.create({
        data: { content: DEFAULT_RESUME },
      });
    }
    return NextResponse.json(profile);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch resume" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const content = body.content as ResumeContent;

    let profile = await prisma.resumeProfile.findFirst();
    if (profile) {
      profile = await prisma.resumeProfile.update({
        where: { id: profile.id },
        data: { content },
      });
    } else {
      profile = await prisma.resumeProfile.create({ data: { content } });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to save resume" }, { status: 500 });
  }
}
