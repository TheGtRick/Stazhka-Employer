# Stazhka for Employers (website)

A separate website for employers. It uses the same Supabase project as the mobile app.

Employers can: register a company, post and edit vacancies, see applicants with their PDF resume, change
application status, chat with candidates, and search the talent pool with skill matching.

## Run it (after you ran supabase/migration_v2.sql from the mobile update)
1. Install Node.js if you have not (you already did for the app).
2. In this folder, copy `.env.example` to `.env.local` and paste the SAME two values as in your mobile `.env`:
   - `NEXT_PUBLIC_SUPABASE_URL` (no `/rest/v1/`, no trailing slash)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (your publishable key)
3. Open PowerShell in this folder and run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:3000 in your browser.

## Demo script (about 3 minutes)
1. Employer site: Register your company (use a NEW email, not your student or admin one). Post a vacancy.
2. Mobile app: open that vacancy, tap Apply with a PDF resume and a short message.
3. Employer site: Dashboard shows the new application. Open it. The status changes to Viewed by itself.
   Open the resume, write a reply in the chat. The status changes to Replied.
4. Mobile app: Applications tab now shows the status steps and the employer's message in the chat.
5. Employer site: Find candidates. Students who turned on "Visible to employers" appear here. Pick your
   vacancy to rank them by matching skills.

## Turn an existing account into an employer (optional)
Run in the Supabase SQL Editor:
`update public.profiles set role = 'employer', company_name = 'My Company' where email = 'you@example.com';`

## Known limits (say these honestly in the defence)
- Anyone can register as an employer. There is no company verification yet. Next step: admin approval.
- Chat refreshes every 4 seconds, and there are no email or push notifications yet.
- Candidates can only be contacted by email or by chat after they apply. No "invite to apply" yet.
- Runs on your laptop for the demo. To put it online, deploy this folder to Vercel with the same two variables.
