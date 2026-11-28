# Deploy PolarOps (GitHub → Vercel)

## 1. Push to GitHub
```bash
cd polarops
git init
git add .
git commit -m "PolarOps initial release"
git branch -M main
git remote add origin https://github.com/YOUR-USER/polarops.git
git push -u origin main
```
`.env.local` is git-ignored — your keys never go to GitHub.

## 2. Vercel
1. vercel.com → Add New → Project → import the repo (Framework: Next.js, no settings to change).
2. Environment Variables (Production + Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GROQ_API_KEY`  (keep it secret; never prefix with NEXT_PUBLIC)
   - `NEXT_PUBLIC_SITE_URL` = https://your-domain
   - `RATE_LIMIT_SALT` = any long random string
3. Deploy. Then in **Supabase → Authentication → URL Configuration** set Site URL to your Vercel domain.
4. Vercel → Settings → Functions → set the region closest to your Supabase project (faster responses).

## 3. After deploy
- Visit `/api/health` → `{"ok":true}`.
- Set a monthly spend limit in the Groq console.
- Run `supabase/schema.sql` again whenever you update to a new version (safe to re-run).
