import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const company = await prisma.company.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.role !== undefined && { role: body.role }),
        ...(body.stage !== undefined && { stage: body.stage }),
        ...(body.applyUrl !== undefined && { applyUrl: body.applyUrl }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.matchScore !== undefined && { matchScore: body.matchScore }),
        ...(body.jd !== undefined && { jd: body.jd }),
        ...(body.companyBlurb !== undefined && { companyBlurb: body.companyBlurb }),
        ...(body.generatedKit !== undefined && { generatedKit: body.generatedKit }),
        ...(body.notes !== undefined && { notes: body.notes }),
      },
    });
    return NextResponse.json(company);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update company" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.company.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete company" }, { status: 500 });
  }
}
