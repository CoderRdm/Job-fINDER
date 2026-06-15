import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    let settings = await prisma.appSettings.findUnique({ where: { id: "default" } });
    if (!settings) {
      settings = await prisma.appSettings.create({
        data: { id: "default", aiProvider: "openai" },
      });
    }

    return NextResponse.json({
      aiProvider: settings.aiProvider,
      hasOpenaiKey: Boolean(settings.openaiKey || process.env.OPENAI_API_KEY),
      hasAnthropicKey: Boolean(settings.anthropicKey || process.env.ANTHROPIC_API_KEY),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const settings = await prisma.appSettings.upsert({
      where: { id: "default" },
      update: {
        ...(body.aiProvider !== undefined && { aiProvider: body.aiProvider }),
        ...(body.openaiKey !== undefined && { openaiKey: body.openaiKey || null }),
        ...(body.anthropicKey !== undefined && { anthropicKey: body.anthropicKey || null }),
      },
      create: {
        id: "default",
        aiProvider: body.aiProvider ?? "openai",
        openaiKey: body.openaiKey ?? null,
        anthropicKey: body.anthropicKey ?? null,
      },
    });

    return NextResponse.json({
      aiProvider: settings.aiProvider,
      hasOpenaiKey: Boolean(settings.openaiKey),
      hasAnthropicKey: Boolean(settings.anthropicKey),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
