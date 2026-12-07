# InviteBloom Cloudflare deployment

## What changed
This is a Cloudflare Pages Functions adaptation of the earlier Express/SQLite MVP. It uses D1 through the `DB` binding and Web Crypto for payment-signature and admin-cookie HMAC verification.

## Required Cloudflare settings
- Pages project: `invitebloom`
- D1 binding: `DB` -> `invitebloom-db`
- Secret: `ADMIN_PASSWORD`
- Secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (use TEST credentials initially)

## Deploy
Dashboard drag-and-drop cannot publish Pages Functions. Use Wrangler CLI or Git integration. For Wrangler:

```bash
npm install
npx wrangler login
# Update database_id in wrangler.toml first
npx wrangler d1 migrations apply invitebloom-db --remote
npx wrangler pages secret put ADMIN_PASSWORD --project-name invitebloom
npx wrangler pages secret put RAZORPAY_KEY_ID --project-name invitebloom
npx wrangler pages secret put RAZORPAY_KEY_SECRET --project-name invitebloom
npx wrangler pages deploy public --project-name invitebloom
```

When prompted, enter each secret privately in the terminal. Never paste secrets into source files.

## Important caveats
This is an MVP starter, not a production-certified commerce platform. Add Razorpay webhooks and idempotent reconciliation, rate limiting, CSRF protections for admin actions, robust photo storage (R2), privacy/terms/refund pages, backup and data-retention controls before public launch. Admin login uses an HMAC-signed eight-hour cookie; rotate the password if it is exposed.
