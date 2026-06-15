"use client";

import { KitGeneratorForm } from "@/components/generator/kit-generator-form";
import type { GeneratedKit } from "@/lib/constants";

interface GeneratePageClientProps {
  companies: { id: string; name: string; role: string }[];
  initialCompanyId?: string;
  initialName?: string;
  initialRole?: string;
  initialJd?: string;
  initialBlurb?: string;
  initialKit?: GeneratedKit | null;
}

export function GeneratePageClient(props: GeneratePageClientProps) {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generate Kit</h1>
        <p className="text-slate-400 mt-1">
          AI-powered resume bullets, cold emails, cover letters, and match scores tailored to each role.
        </p>
      </div>
      <KitGeneratorForm {...props} />
    </div>
  );
}
