import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateApplicationKit } from "@/lib/ai";
import { Prisma } from "@prisma/client";
import { DEFAULT_RESUME, type ResumeContent } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { companyId, companyName, role, jd, companyBlurb } = body;

    if (!companyName || !role || !jd) {
      return NextResponse.json(
        { error: "Company name, role, and job description are required" },
        { status: 400 }
      );
    }

    let profile = await prisma.resumeProfile.findFirst();
    const resumeContent = (profile?.content as ResumeContent) ?? DEFAULT_RESUME;

    const kit = await generateApplicationKit({
      resumeContent,
      companyName,
      role,
      jd,
      companyBlurb,
    });

    if (companyId) {
      await prisma.company.update({
        where: { id: companyId },
        data: {
          jd,
          companyBlurb: companyBlurb ?? null,
          generatedKit: kit as Prisma.InputJsonValue,
          matchScore: kit.match_score.score,
        },
      });
    } else {
      const existing = await prisma.company.findFirst({
        where: { name: companyName, role },
      });
      if (existing) {
        await prisma.company.update({
          where: { id: existing.id },
          data: {
            jd,
            companyBlurb: companyBlurb ?? null,
            generatedKit: kit as Prisma.InputJsonValue,
            matchScore: kit.match_score.score,
          },
        });
      }
    }

    return NextResponse.json({ kit });
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
