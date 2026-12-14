# CKT Enterprises Website & Business Workspace

Premium, responsive solar-solutions website and private CKT administration workspace.

## Public website
- `index.html` — home page, service information, contact and enquiry form
- `about.html` — company information
- `calculator.html` — indicative solar savings calculator
- `solar-pricing.html` — active solar prices from the CKT price catalogue
- `public-quotation.html` — customer quotation-request form and downloadable request-summary PDF
- `subsidy.html` — general PM Surya Ghar scheme guidance

## CKT admin workspace
- `dashboard.html` — secure admin sign-in and workspace dashboard
- `customers.html`, `enquiries.html`, `followups.html` — customer and lead management
- `quotations.html`, `payments.html` — quotation documents, project ledger, payment entries and receipts
- `price-management.html` — maintain the public solar price catalogue
- `expenses.html`, `analytics.html` — expense records and business reports
- `site-visits.html`, `reviews.html`, `settings.html` — operational tools and business settings

## Data and security
- Supabase browser configuration is in `supabase-config.js`. It must contain only the project's publishable/anon key; never put a service-role key or private secret in website code.
- Database tables and access policies are documented in the `*.sql` schema and migration files. Apply the required SQL in the intended CKT Supabase project before enabling a module.
- Admin data access is protected by Supabase authentication and row-level security policies. Keep CKT data separate from any other business workspace.
- Public enquiry, quotation-request and review forms submit to their respective CKT database tables. Customer quotation-request PDFs are preliminary summaries, not final binding quotations.
- Public solar prices are read from active records in the CKT solar-price catalogue. Confirm prices and scheme eligibility before making a final customer offer.

## Publish with GitHub Pages
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then save.
4. The public site is published at `https://suryonicenergy-droid.github.io/ckt-enterprises/` after the Pages deployment completes.

## Important
Government scheme information is general guidance only. Subsidy eligibility, amount and approval depend on current official rules and the customer's circumstances. Verify details through the official portal: https://pmsuryaghar.gov.in/.
