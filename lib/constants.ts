export const APPLICATION_STATUSES = [
  { value: "to_apply", label: "To Apply" },
  { value: "applied", label: "Applied" },
  { value: "heard_back", label: "Heard Back" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]["value"];

export interface ResumeContent {
  name: string;
  college: string;
  cgpa: string;
  experience: {
    title: string;
    period: string;
    bullets: string[];
  };
  skills: string[];
  projects: { name: string; description: string }[];
  achievements: string[];
}

export const DEFAULT_RESUME: ResumeContent = {
  name: "Ridam Goyal",
  college: "MNIT Jaipur, EE, CGPA 7.89",
  cgpa: "7.89",
  experience: {
    title: "Wells Fargo SWE Intern",
    period: "May 2026–Present",
    bullets: [
      "Built MCP server to expose COBOL codebase as LLM context",
      "Static analysis pipelines for dependency graphs and architecture docs",
      "AI agent for financial compliance validation on sales/credit data",
    ],
  },
  skills: [
    "JavaScript",
    "Python",
    "C++",
    "React",
    "Next.js",
    "Node.js",
    "PostgreSQL",
    "MongoDB",
    "AWS EC2",
    "Docker",
    "RAG",
    "LangChain",
    "OpenAI API",
    "Vector DBs",
  ],
  projects: [
    {
      name: "AI Resume Builder & ATS Optimizer",
      description: "Next.js, AWS EC2, Docker",
    },
    {
      name: "GitBot RAG chatbot",
      description: "ChromaDB, Llama 3.3 70B, Sentence Transformers",
    },
  ],
  achievements: [
    "2nd place TechExcel Hackathon (50 teams)",
    "400+ LeetCode problems",
  ],
};

export interface GeneratedKit {
  resume_bullets: string[];
  cold_email: { subject: string; body: string };
  why_us: string;
  cover_letter: string;
  match_score: { score: number; reasoning: string };
}

export interface SeedStartup {
  name: string;
  role: string;
  stage: string;
  location: string;
  applyUrl: string;
  ycBatch?: string;
  description: string;
}

export const DISCOVERY_STARTUPS: SeedStartup[] = [
  {
    name: "Flagright",
    role: "Software Engineer",
    stage: "AI AML compliance",
    location: "Bengaluru",
    applyUrl: "https://www.workatastartup.com/companies/flagright",
    ycBatch: "YC W22",
    description: "AI-powered AML compliance platform for fintech",
  },
  {
    name: "Emergent",
    role: "Full Stack Engineer",
    stage: "AI app builder",
    location: "Bengaluru",
    applyUrl: "https://www.workatastartup.com/companies/emergent",
    ycBatch: "YC S24",
    description: "Build AI applications with natural language",
  },
  {
    name: "Sarvam AI",
    role: "ML Engineer",
    stage: "India sovereign LLM",
    location: "Bengaluru",
    applyUrl: "https://www.sarvam.ai/careers",
    description: "Building sovereign LLMs for Indian languages",
  },
  {
    name: "Raven",
    role: "Software Engineer",
    stage: "AI for manufacturing",
    location: "India",
    applyUrl: "https://www.ycombinator.com/companies/raven",
    ycBatch: "YC",
    description: "AI copilot for manufacturing operations",
  },
  {
    name: "Mesh",
    role: "Backend Engineer",
    stage: "AI accounting agents",
    location: "Remote",
    applyUrl: "https://www.workatastartup.com/jobs/80597",
    ycBatch: "YC",
    description: "AI agents for accounting automation",
  },
  {
    name: "14.ai",
    role: "Full Stack Engineer",
    stage: "Full stack AI",
    location: "Remote",
    applyUrl: "https://www.ycombinator.com/companies/14-ai/jobs",
    ycBatch: "YC W24",
    description: "Full-stack AI platform for enterprises",
  },
  {
    name: "Cloudglue",
    role: "ML Engineer",
    stage: "Multimodal AI infra",
    location: "Remote",
    applyUrl: "https://www.ycombinator.com/companies/cloudglue/jobs",
    ycBatch: "YC",
    description: "Infrastructure for multimodal AI applications",
  },
  {
    name: "Novaflow",
    role: "Software Engineer",
    stage: "AI for biology labs",
    location: "Remote",
    applyUrl: "https://www.ycombinator.com/companies/novaflow",
    ycBatch: "YC",
    description: "AI automation for biology research labs",
  },
  {
    name: "OrbitShift",
    role: "Software Engineer",
    stage: "AI sales SaaS",
    location: "India",
    applyUrl: "https://www.orbitshift.com",
    description: "AI-powered sales intelligence platform",
  },
  {
    name: "Pulse",
    role: "ML Engineer",
    stage: "Document extraction AI",
    location: "Remote",
    applyUrl: "https://www.workatastartup.com",
    ycBatch: "YC S24",
    description: "AI document extraction and processing",
  },
];

export const SEED_COMPANIES = DISCOVERY_STARTUPS.map((s) => ({
  name: s.name,
  role: s.role,
  stage: s.stage,
  applyUrl: s.applyUrl,
  status: "to_apply" as const,
}));

export function resumeToText(content: ResumeContent): string {
  return `
Name: ${content.name}
College: ${content.college}
CGPA: ${content.cgpa}

Experience: ${content.experience.title} (${content.experience.period})
${content.experience.bullets.map((b) => `  - ${b}`).join("\n")}

Skills: ${content.skills.join(", ")}

Projects:
${content.projects.map((p) => `  - ${p.name}: ${p.description}`).join("\n")}

Achievements: ${content.achievements.join("; ")}
`.trim();
}
