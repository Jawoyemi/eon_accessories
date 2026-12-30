# Vercel frontend and free Render staging

The repository contains the React frontend, FastAPI backend, and Go payment
service. Deploy the frontend as a Vercel project and use the root `render.yaml`
to create the two backend services on Render. PostgreSQL is hosted by Supabase
and Redis by Upstash. The free setup is for development and staging; it is not
reliable for a live store.

## Render setup

1. Create a Render Blueprint from this GitHub repository and select the root
   `render.yaml`.
2. When prompted for unsynchronized variables, enter:
   - `DATABASE_URL`: the Supabase **Session pooler** connection string (port
     `5432`), with `?sslmode=require` appended if it is not already present.
   - `PAYSTACK_SECRET_KEY`: the Paystack **test** secret key.
   - `FRONTEND_URL`: the exact Vercel HTTPS origin, without a trailing slash.
   - `MAIL_PASSWORD`: the Resend API key (`re_...`).
   - `MAIL_FROM`: a sender address on your verified Resend domain.
   - `REDIS_URL`: the Upstash **TCP** Redis URL beginning with `rediss://`.
   - `SUPABASE_URL`: your Supabase project URL, such as
     `https://<project-ref>.supabase.co`.
   - `SUPABASE_SERVICE_ROLE_KEY`: the Supabase secret/service-role API key.
     Keep it only in Render; never put it in Vercel or the frontend.
   The payment service gets this same database URL through the `eon-api`
   service reference; enter it only once.
3. In Supabase Storage, create a **public** bucket named `product-images`.
   Public access is for reading product photos; uploads still go through the
   admin-protected API using the server-only key.
4. Wait for `eon-api` and `eon-payment` to finish deploying. Copy the public
   URL shown for `eon-api`; Vercel needs it as `VITE_BACKEND_URL`.

For an already-created Blueprint, add `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET=product-images`
manually in the `eon-api` service's Environment settings. Existing services
are not prompted again for new `sync: false` variables. Save the changes and
redeploy the API.

The payment service is a separate Docker web service in this same repository.
It does not need to be moved into the backend folder. Render exposes it publicly
because free services cannot receive private network traffic; requests from the
API are protected by the generated `PAYMENT_API_KEY`.

## Vercel setup

Create a Vercel project from the same GitHub repository and set its root
directory to `frontend`. Add these environment variables for the environments
you use:

- `VITE_BACKEND_URL`: the public `eon-api` Render origin, with no trailing
  slash.
- `VITE_PAYSTACK_PUBLIC_KEY`: the matching Paystack **test** public key.

Redeploy Vercel after changing either variable. If you later add your GoDaddy
domain to Vercel, set Render's `FRONTEND_URL` to that exact HTTPS origin.

## Free-tier limits to understand

- Render free web services sleep after 15 minutes without traffic and can take
  about a minute to wake. Requests during wake-up can time out.
- Their local files are ephemeral. Product images uploaded to the API are lost
  after restarts, redeploys, and sleep. Product uploads go to Supabase Storage;
  create the public `product-images` bucket and set the Supabase storage
  variables above before uploading catalog photos.
- Supabase Free includes 500 MB of database storage and can pause projects
  after a week of low activity. Check current usage and keep an independent
  backup; the free plan does not include automatic backups.
- Upstash's free Redis plan includes 250 MB and 500,000 commands per month.
  Watch usage in the Upstash dashboard; use its TCP `rediss://` URL because
  this backend uses `redis-py`, not Upstash's REST API.
- Render blocks outbound SMTP ports 25, 465, and 587 on free services. The
  Blueprint sets `MAIL_TRANSPORT=resend_api`, which sends email over HTTPS using
  the Resend API key in `MAIL_PASSWORD`.
- The two free web services share the workspace's monthly free instance hours.

These limits mean this setup is for staging only. Do not use it for live orders
or customer data that you cannot afford to lose. Before launch, move the API
and payment service to always-on paid compute, move Postgres to a paid plan with
backups, and give uploads durable storage. Before launch, review the Upstash
plan's availability and command limits against expected traffic.

## Paystack webhook

In Paystack's dashboard, set the webhook URL to:

```text
https://<your-render-api-host>/api/webhooks/paystack
```

Paystack sends webhooks to FastAPI, which verifies the signature and updates
the matching payment transaction and order.

## First admin account

After registering your own account, run this from the API service shell:

```sh
python set_admin.py you@example.com
```

Free Render web services do not provide a shell. For a free staging deploy,
temporarily allowlist your trusted client IP on the Render database and run the
script from a local environment configured with that database URL; remove the
IP allowlist entry afterward. Otherwise, upgrade the API service before
promoting the account. Sign out and back in after promotion to receive a fresh
admin token.

## Switch from test to live Paystack

When Paystack live keys are available, set `PAYSTACK_SECRET_KEY` on Render to
the matching live secret and `VITE_PAYSTACK_PUBLIC_KEY` on Vercel to the live
public key. Redeploy both services. The Go payment service receives the secret
through a Render service environment reference.

## Database migration safety

An empty database is created from the current SQLAlchemy models and stamped at
Alembic head by `bootstrap_db.py`. A database with application tables but no
Alembic version record stops instead of being stamped automatically. Back up
any existing database, identify the revision that matches its schema, then run
`alembic stamp <revision>` and `alembic upgrade head` from the API service
shell. Bootstrap cannot restore deleted data.

When switching an existing Render database to Supabase, do not point the app at
an empty Supabase project if the Render database contains accounts, orders, or
catalog data. Export and restore the data first, verify it in Supabase, then
change `DATABASE_URL` in Render. Keep the old Render database until the
Supabase-backed services have been checked. For a brand-new Supabase database,
the API's `bootstrap_db.py` creates the schema and stamps Alembic at startup;
the payment service uses the same database URL.
