# restore404.site

A deliberately "broken" landing page for restore404.com that collects user emails with a glitch/system failure aesthetic.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Supabase Database Setup

Run this SQL in your Supabase SQL editor to create the `leads` table:

```sql
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
```

### 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-only, never expose to client)
- `RESEND_API_KEY` - Resend API key for sending notification emails
- `LEAD_TO_EMAIL` - Email address to receive lead notifications (e.g., `error@restore404.com`)
- `LEAD_FROM_EMAIL` - Email address to send from (e.g., `notify@restore404.com`)

**Note:** `.env.local` and `.env*.local` files are already in `.gitignore` and will not be committed.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.

## How It Works

1. User enters email on the landing page
2. Email is validated (required, format, length < 255)
3. Email is inserted into Supabase `leads` table (lowercased and trimmed)
4. If the email is **new** (not a duplicate), a notification email is sent via Resend
5. Duplicate emails are handled gracefully (return `ok: true` without sending email)
6. Success/error states are displayed in the UI

## Deploy on Vercel

1. Push your code to a Git repository
2. Import the project in [Vercel](https://vercel.com/new)
3. Add all environment variables in Vercel's project settings
4. Deploy

The environment variables are already configured in Vercel and will be automatically used during deployment.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (database)
- **Resend** (email notifications)
