# Cabme.ng ride project

Responsive Cabme.ng website with a ride-request form, deployed as a Netlify site with a Netlify Function that writes ride requests to Supabase.

## Deploy on Netlify

1. Push this repository to GitHub and import it in Netlify.
2. In Netlify site settings, set the production branch to `main`. The root `netlify.toml` sets the app base directory to `cabme-ng`, publishes the static site, configures the function directory, and routes `/api/ride-requests` to the function.
3. Trigger a deploy. No frontend build command or framework preset is required.
4. Add the Supabase environment variables in **Site configuration → Environment variables** (or **Project configuration → Environment variables** in the current Netlify UI):
   - `SUPABASE_URL` — the project URL from Supabase Project Settings → API.
   - `SUPABASE_SERVICE_ROLE_KEY` — the service-role/secret key from Supabase Project Settings → API. Keep it secret; never add it to HTML, browser JavaScript, Git, or a public variable.
   Make them available to the Functions runtime, then redeploy after setting or changing them.
5. Run the SQL below in the Supabase SQL Editor.
6. Test the public site, then submit a ride request. A successful request returns HTTP 201 and creates a `pending` row in `public.ride_requests`.

## Supabase setup

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor. The table has row-level security enabled and does not grant browser clients access. The Netlify Function uses the server-only service role key to insert requests. Never expose that key to the browser or commit it to this repository.

## Local preview

From `cabme-ng`, serve the static files with a local web server. The booking endpoint requires Netlify Functions and Supabase; use `netlify dev` with the Netlify CLI and local environment variables to test the complete flow. Do not commit a local `.env` file.

## Scope and launch checklist

This is a ride-request intake site, not a complete dispatch platform. It does not assign drivers, calculate fares, process payments, or confirm rides; the team must contact the rider. Before public launch, configure rate limiting/abuse monitoring, add an appropriate privacy notice and data retention policy, verify contact and service-area details, and test the deployed form. If the function returns 503, check that both Netlify variables are configured for Functions and redeploy. If it returns 502, verify the Supabase project URL, key, and schema.
