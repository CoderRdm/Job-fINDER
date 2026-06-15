# Deploy StartupApply (Vercel + Neon)

## 1. Create a free PostgreSQL database (Neon)

1. Go to [https://neon.tech](https://neon.tech) and sign up.
2. Create a new project (e.g. `startup-jobs`).
3. Copy the **connection string** (pooled recommended for serverless):
   ```
   postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

## 2. Push database schema

From your machine (one-time):

```bash
cd startup-job-assistant
# Paste your Neon connection string
set DATABASE_URL="postgresql://..."
npx prisma db push
npm run db:seed
```

## 3. Deploy on Vercel

1. Go to [https://vercel.com/new](https://vercel.com/new).
2. Import **CoderRdm/Job-fINDER** from GitHub.
3. Add **Environment Variables**:

   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | Your Neon connection string |
   | `OPENAI_API_KEY` | Your OpenAI API key |
   | `AI_PROVIDER` | `openai` |

4. Click **Deploy**.

## 4. After deploy

Visit your Vercel URL (e.g. `https://job-finder.vercel.app`). The app auto-seeds startups on first load if the DB is empty.

## CLI deploy (optional)

```bash
npx vercel login
npx vercel link
npx vercel env add DATABASE_URL
npx vercel env add OPENAI_API_KEY
npx vercel --prod
```
