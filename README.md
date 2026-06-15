# StartupApply — AI Job Application Assistant

Track startup job applications and generate tailored AI application kits (resume bullets, cold emails, cover letters, match scores).

## Local setup

```bash
npm install
cp .env.example .env
# Edit DATABASE_URL and OPENAI_API_KEY in .env
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000

## Deploy

See **[DEPLOY.md](./DEPLOY.md)** for Vercel + Neon deployment (free tier).

Quick summary:
1. Create a free DB at [neon.tech](https://neon.tech)
2. Run `npx prisma db push` and `npm run db:seed` with your Neon URL
3. Import [github.com/CoderRdm/Job-fINDER](https://github.com/CoderRdm/Job-fINDER) on [vercel.com/new](https://vercel.com/new)
4. Set `DATABASE_URL`, `OPENAI_API_KEY`, and `AI_PROVIDER=openai`
