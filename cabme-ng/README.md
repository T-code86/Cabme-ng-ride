# Cabme.ng ride project

A responsive Cabme.ng landing page and ride-request starter built on the existing project. It includes a mobile-friendly service site, an accessible ride-request dialog, and a Vercel serverless endpoint that can save requests to Supabase.

## Run locally

The site is static HTML/CSS/JavaScript with no build step. From this directory, serve it with any local static server. For example, with Node installed:

```sh
npx serve .
```

The booking endpoint needs a serverless environment, so ride requests will not save when the site is served as plain static files.

## Enable ride-request storage

1. Create a Supabase project.
2. In its SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).
3. Deploy this directory as the Vercel project root so `api/ride-requests.js` is available at `/api/ride-requests`.
4. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as Vercel environment variables for the deployment. Keep the service-role key secret; never put it in browser code or commit it to Git.
5. Redeploy, then submit a test request and verify it appears in the `ride_requests` table.

The API validates the request and only accepts ride requests. It does not assign a driver, calculate a fare, process payments, or confirm a booking. The site explicitly tells riders that the team must follow up. Contact links remain available if the backend has not been configured.

## Before launch

Configure abuse/rate limiting and monitoring for the public booking endpoint, set up a privacy notice and retention policy for phone numbers and trip locations, verify the live operating area and contact details, and test the booking flow on the deployed domain. Do not treat a submitted request as a confirmed ride.
