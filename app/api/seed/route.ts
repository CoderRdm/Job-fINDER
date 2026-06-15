import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEFAULT_RESUME, SEED_COMPANIES } from "@/lib/constants";

export async function POST() {
  try {
    const companyCount = await prisma.company.count();
    if (companyCount === 0) {
      await prisma.company.createMany({
        data: SEED_COMPANIES.map((c) => ({
          name: c.name,
          role: c.role,
          stage: c.stage,
          applyUrl: c.applyUrl,
          status: c.status,
        })),
      });
    }

    const resumeCount = await prisma.resumeProfile.count();
    if (resumeCount === 0) {
      await prisma.resumeProfile.create({ data: { content: DEFAULT_RESUME } });
    }

    await prisma.appSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default", aiProvider: "openai" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
