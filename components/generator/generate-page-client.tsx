"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { KitGeneratorForm } from "@/components/generator/kit-generator-form";
import type { GeneratedKit } from "@/lib/constants";

function GeneratePageContent() {
  const searchParams = useSearchParams();
  const companyId = searchParams.get("companyId") ?? undefined;
  const [companies, setCompanies] = useState<{ id: string; name: string; role: string }[]>([]);
  const [initialData, setInitialData] = useState<{
    name: string;
    role: string;
    jd: string;
    blurb: string;
    kit: GeneratedKit | null;
  }>({ name: "", role: "", jd: "", blurb: "", kit: null });

  useEffect(() => {
    fetch("/api/companies")
      .then((r) => r.json())
      .then(setCompanies)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!companyId) return;
    fetch("/api/companies")
      .then((r) => r.json())
      .then((all: Array<{
        id: string;
        name: string;
        role: string;
        jd: string | null;
        companyBlurb: string | null;
        generatedKit: GeneratedKit | null;
      }>) => {
        const company = all.find((c) => c.id === companyId);
        if (company) {
          setInitialData({
            name: company.name,
            role: company.role,
            jd: company.jd ?? "",
            blurb: company.companyBlurb ?? "",
            kit: company.generatedKit,
          });
        }
      })
      .catch(() => {});
  }, [companyId]);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generate Kit</h1>
        <p className="text-slate-400 mt-1">
          AI-tailored resume bullets, cold email, cover letter, and match score
        </p>
      </div>
      <KitGeneratorForm
        initialCompanyId={companyId}
        initialName={initialData.name}
        initialRole={initialData.role}
        initialJd={initialData.jd}
        initialBlurb={initialData.blurb}
        initialKit={initialData.kit}
        companies={companies}
      />
    </div>
  );
}

export function GeneratePageClient() {
  return (
    <Suspense fallback={<div className="text-slate-400">Loading...</div>}>
      <GeneratePageContent />
    </Suspense>
  );
}
