import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "./db";
import type { GeneratedKit } from "./constants";
import { resumeToText, type ResumeContent } from "./constants";

const SYSTEM_PROMPT =
  "You are an expert technical recruiter and career coach. Given a candidate's resume and a job description, generate highly tailored application materials.";

function buildUserPrompt(
  resumeContext: string,
  companyName: string,
  role: string,
  jd: string,
  companyBlurb?: string
): string {
  return `
CANDIDATE PROFILE:
${resumeContext}

TARGET COMPANY: ${companyName}
ROLE: ${role}
${companyBlurb ? `COMPANY BLURB: ${companyBlurb}\n` : ""}
JOB DESCRIPTION: ${jd}

Generate:
1. RESUME_BULLETS: 4 bullet points rewritten from candidate's experience to match this JD. Use strong action verbs, quantify where possible, mirror JD language.
2. COLD_EMAIL: Subject line + email body under 150 words to the founder. Reference specific things about the company. End with a soft CTA.
3. WHY_US: 2-3 sentence answer to 'Why this company?' for application forms.
4. COVER_LETTER: 250-word cover letter.
5. MATCH_SCORE: Score out of 100 with 2-line reasoning.

Return as valid JSON only with keys: resume_bullets (array), cold_email (object with subject and body), why_us (string), cover_letter (string), match_score (object with score and reasoning).
`.trim();
}

function parseKitResponse(text: string): GeneratedKit {
  const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
  const parsed = JSON.parse(cleaned) as GeneratedKit;

  if (
    !Array.isArray(parsed.resume_bullets) ||
    !parsed.cold_email?.subject ||
    !parsed.cold_email?.body ||
    typeof parsed.why_us !== "string" ||
    typeof parsed.cover_letter !== "string" ||
    typeof parsed.match_score?.score !== "number"
  ) {
    throw new Error("Invalid AI response structure");
  }

  return parsed;
}

async function getApiKeys() {
  const settings = await prisma.appSettings.findUnique({
    where: { id: "default" },
  });

  return {
    provider: settings?.aiProvider ?? process.env.AI_PROVIDER ?? "openai",
    openaiKey: settings?.openaiKey ?? process.env.OPENAI_API_KEY ?? "",
    anthropicKey: settings?.anthropicKey ?? process.env.ANTHROPIC_API_KEY ?? "",
  };
}

export async function generateApplicationKit(params: {
  resumeContent: ResumeContent;
  companyName: string;
  role: string;
  jd: string;
  companyBlurb?: string;
}): Promise<GeneratedKit> {
  const { provider, openaiKey, anthropicKey } = await getApiKeys();
  const resumeContext = resumeToText(params.resumeContent);
  const userPrompt = buildUserPrompt(
    resumeContext,
    params.companyName,
    params.role,
    params.jd,
    params.companyBlurb
  );

  if (provider === "anthropic") {
    if (!anthropicKey) {
      throw new Error("Anthropic API key not configured. Add it in Settings.");
    }
    const anthropic = new Anthropic({ apiKey: anthropicKey });
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from Anthropic");
    }
    return parseKitResponse(textBlock.text);
  }

  if (!openaiKey) {
    throw new Error("OpenAI API key not configured. Add it in Settings.");
  }

  const openai = new OpenAI({ apiKey: openaiKey });
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenAI");
  }

  return parseKitResponse(content);
}
