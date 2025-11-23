# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Set Up Supabase

1. **Create Project** at [supabase.com](https://supabase.com)
2. **Enable Email Auth** in Authentication → Providers
3. **Run Schema**: Copy `supabase/schema.sql` to SQL Editor and run
4. **Get Credentials**: Settings → API (copy URL and anon key)

### 3. Configure Environment

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Important:** Replace placeholder values with your actual credentials!

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` and sign up!

## Troubleshooting

### "Failed to fetch" or "Supabase not configured"
- ✅ Check `.env` file exists in `frontend/` directory
- ✅ Verify variable names: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- ✅ Replace placeholder values with real Supabase credentials
- ✅ **Restart dev server** after creating/updating `.env`
- ✅ Run `npm run check-env` to verify file contents

### Authentication Issues
- Enable Email provider in Supabase
- Disable "Confirm email" for testing (or check your email)
- Verify project is active

### Database Issues
- Run `supabase/schema.sql` in SQL Editor
- Check tables exist in Table Editor

## Verify Setup

1. Sign up for an account
2. Navigate to Consent Center
3. Run a decision in Decision Explorer
4. Check Governance Dashboard for logs

If everything works, you're all set! 🎉

