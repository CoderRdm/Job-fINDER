import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(companies);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch companies" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const company = await prisma.company.create({
      data: {
        name: body.name,
        role: body.role,
        stage: body.stage ?? null,
        applyUrl: body.applyUrl,
        status: body.status ?? "to_apply",
        jd: body.jd ?? null,
        notes: body.notes ?? null,
      },
    });
    return NextResponse.json(company, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create company" }, { status: 500 });
  }
}
