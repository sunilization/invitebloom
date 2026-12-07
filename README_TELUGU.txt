INVITEBLOOM — CLOUDFLARE PAGES + FUNCTIONS PACKAGE

IMPORTANT:
- This package includes the customer editor/gallery, Cloudflare Pages Functions API, D1 schema, Razorpay integration foundation, and admin login/orders endpoint.
- It is NOT deployed yet. Do not upload this ZIP using the dashboard drag-and-drop screen: that method deploys static assets only and does not deploy the Functions folder.
- Deploy this package with Wrangler CLI or connect a Git repository. The easiest guided method is to use Wrangler from a computer with Node.js installed.

BEFORE DEPLOY:
1. In wrangler.toml, replace REPLACE_WITH_YOUR_D1_DATABASE_ID with the D1 database ID shown in Cloudflare.
2. Apply the database migration:
   npx wrangler d1 migrations apply invitebloom-db --remote
3. Add secrets to the Pages project:
   npx wrangler pages secret put ADMIN_PASSWORD --project-name invitebloom
   npx wrangler pages secret put RAZORPAY_KEY_ID --project-name invitebloom
   npx wrangler pages secret put RAZORPAY_KEY_SECRET --project-name invitebloom
4. Deploy from this folder:
   npx wrangler pages deploy public --project-name invitebloom

D1:
- The binding name must be DB and database name invitebloom-db.
- The SQL migration is migrations/0001_init.sql.

PAYMENTS:
- Start with Razorpay TEST keys only.
- Do not add the Razorpay secret to public HTML or share it in chat.
- Before real customers/payments, add webhook reconciliation, rate limits, privacy/terms/refund policies, backups, and production security review.

CURRENT SCOPE:
- Three editable invitation themes, live preview, couple photo upload (stored in order JSON for this MVP), package prices, Razorpay order creation/signature verification, unique paid invitation links, HTML download, and password-protected admin order list.
- No template upload UI yet; additional designs can be added by editing the front-end and invitation renderer.
