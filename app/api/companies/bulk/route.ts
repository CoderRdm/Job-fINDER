import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const companies = body.companies as Array<{
      name: string;
      role: string;
      stage?: string;
      applyUrl: string;
      status?: string;
    }>;

    if (!Array.isArray(companies) || companies.length === 0) {
      return NextResponse.json({ error: "Invalid companies array" }, { status: 400 });
    }

    const result = await prisma.company.createMany({
      data: companies.map((c) => ({
        name: c.name,
        role: c.role,
        stage: c.stage ?? null,
        applyUrl: c.applyUrl,
        status: c.status ?? "to_apply",
      })),
      skipDuplicates: true,
    });

    return NextResponse.json({ count: result.count });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to bulk import" }, { status: 500 });
  }
}
