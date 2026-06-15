import { prisma } from "@/lib/db";
import { GeneratePageClient } from "./generate-client";

export const dynamic = "force-dynamic";

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: { companyId?: string };
}) {
  const companies = await prisma.company.findMany({
    select: { id: true, name: true, role: true, jd: true, companyBlurb: true, generatedKit: true },
    orderBy: { name: "asc" },
  });

  const selected = searchParams.companyId
    ? companies.find((c) => c.id === searchParams.companyId)
    : null;

  return (
    <GeneratePageClient
      companies={companies}
      initialCompanyId={selected?.id}
      initialName={selected?.name}
      initialRole={selected?.role}
      initialJd={selected?.jd ?? ""}
      initialBlurb={selected?.companyBlurb ?? ""}
      initialKit={selected?.generatedKit as Parameters<typeof GeneratePageClient>[0]["initialKit"]}
    />
  );
}
