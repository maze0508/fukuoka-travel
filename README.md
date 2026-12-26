# 福岡冬日旅行手帖（2027）

Next.js + Supabase collaborative travel journal. Responsive for iOS, Android and desktop.

## Features
- Two travel groups with separate flight/accommodation information.
- Date-based itinerary from 2027-01-08 to 2027-01-15.
- Expense records with date, item, category, amount, currency, payer, group and paid/unpaid state.
- Winter packing checklist with recommended items for adults, self-drive and a 2-year-old child; checklist edits sync to the selected group.
- Photo-free destination and food check-ins: add custom text entries and sync completion state. No photo upload, photo album, or Supabase Storage dependency.
- Japan tax-refund guide reflecting the refund method effective 2026-11-01, including Fukuoka Airport steps and cash-refund notes.
- Email magic-link sign-in and Supabase Realtime refresh.

## Local setup
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Create a Supabase project.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. Copy `.env.example` to `.env.local` and fill in the project URL and anon key from Supabase Project Settings → API.
6. In Supabase Authentication → URL Configuration, add your local URL (`http://localhost:3000`) and deployed Vercel URL to Site URL / Redirect URLs.
7. Run `npm run dev` and open `http://localhost:3000`.

## Deploy to Vercel
1. Push this folder to a private GitHub repository.
2. Import the repository in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as Vercel environment variables.
4. Deploy. Add the Vercel domain to Supabase Auth redirect URLs.
5. Invite only the travel companions who should access the shared journal.

## Data model and access
- `travel_items` stores typed JSON records (`expense`, `packing`, `checkin`, `note`) and group IDs (`group-one`, `group-two`).
- `trip_members` controls which authenticated users can read and edit each group.
- Flight, hotel and seed itinerary details are static starter content in `app/page.tsx`; later edits can move them into database records for full trip-plan editing.
- The project does not create or use a Supabase Storage bucket. If you previously ran the earlier photo-enabled SQL, review and optionally run `supabase/remove_photo_storage.sql`; it removes old photo policies and drops the old bucket only when it is empty (it does not delete existing images).

## Add travel companions securely
1. Each companion enters their email in the site and completes the magic-link sign-in once.
2. In Supabase Dashboard → Authentication → Users, copy their user UUID.
3. In SQL Editor, add one membership row per group they should access, using the examples at the bottom of `supabase/schema.sql`.
4. Only users with a matching `trip_members` row can read or edit that group's records.

## Japan tax refund guide
The in-site guide is based on official information for the refund method effective for purchases made on or after 2026-11-01. In brief: travelers pay the tax-inclusive price at the shop; customs confirmation must be completed at departure within 90 days of purchase and before airline baggage check-in; if the kiosk/VJW result is RED, the goods must be presented to Customs. At Fukuoka Airport, cash refunds are in Japanese yen only, and shop/operator support varies. Travelers concerned about sharing card, bank or app refund details can ask the shop whether cash refund is available and select it at purchase. Cash does not eliminate all personal-data processing because shops still handle passport and purchase records.

Official references:
- Fukuoka Airport: https://www.fukuoka-airport.jp/tw/taxrefund.html
- Japan Tourism Agency FAQ: https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00027.html
- Japan Customs: https://www.customs.go.jp/kaigairyoko/taxrefund.htm

## Known setup boundaries
- This repository is deploy-ready source, not a deployed public website. A Supabase project and Vercel account are required to activate cloud sync and obtain a public URL.
- Opening hours, fares, driving times, reservation availability and route conditions are deliberately marked for confirmation rather than invented.
- Expense totals are displayed separately by currency; no exchange rate is assumed.
- The cash refund option depends on the tax-free shop and refund operator. Confirm eligibility and method when shopping; airport operating hours may change.
