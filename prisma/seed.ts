import { PrismaClient } from "@prisma/client";
import { DEFAULT_RESUME, SEED_COMPANIES } from "../lib/constants";

const prisma = new PrismaClient();

async function main() {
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
    console.log(`Seeded ${SEED_COMPANIES.length} companies`);
  }

  const resumeCount = await prisma.resumeProfile.count();
  if (resumeCount === 0) {
    await prisma.resumeProfile.create({
      data: { content: DEFAULT_RESUME },
    });
    console.log("Seeded default resume profile");
  }

  await prisma.appSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default", aiProvider: "openai" },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
