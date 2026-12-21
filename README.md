# Visit Hub Rwanda

A visitor-services marketplace for Rwanda. Visitors find, compare and request bookings for transport, stays, experiences, food, event services and packages from verified local providers. Providers manage listings and requests. Administrators verify providers, monitor bookings, handle complaints and track pilot metrics.

This is a front-end prototype built from the Rwanda Visitor Experience Platform requirements deck.

## Features

- Visitor site: search, filters, sorting, saved services, per-category booking forms, full price before requesting, trip tracking by reference number, cancellation by agreed terms, reviews after completed bookings, support tickets
- Booking rules: a request stays Pending until the provider accepts and payment is verified; duplicate requests are blocked; blocked or full dates cannot be requested or confirmed; failed payments are never shown as successful; each booking keeps the price and terms agreed at the time
- Provider dashboard: verification, listings, availability, capacity, accept or reject, finance (commission and net), review replies
- Admin dashboard: analytics, provider verification, users, listings moderation, bookings, money, complaints, fee settings, audit log
- Open browsing: every page can be viewed without logging in. Dashboards show sample data in preview mode; actions ask you to log in
- Six languages: English, French, Spanish, Italian, Dutch and Kinyarwanda
- Light and dark mode
- Real photos of Rwanda from Wikimedia Commons, credited on the Photo credits page

## Sample accounts

All use the password `demo123`.

| Role | Email |
| --- | --- |
| Visitor | visitor@demo.rw |
| Provider (verified) | provider@demo.rw |
| Provider (awaiting verification) | trails@demo.rw |
| Administrator | admin@demo.rw |

## Limits of this prototype

- Data is stored in the browser (localStorage). Each visitor sees their own copy.
- Payments use a simulated test gateway. Email and SMS appear under Alerts instead of being sent.
- Listing descriptions are in English in every language.

## Run locally

It is a static site with no build step. Open `index.html`, or serve the folder:

```
npx serve .
```

## Deploy

Import the repository in Vercel with the "Other" framework preset. No build command and no output directory are needed.

## Disclaimer

Independent startup concept. Not an official government, tourism authority, Formula 1, FIA or event organiser product, and no partnership is implied.

Live site: https://rwanda-visit-hub.vercel.app
