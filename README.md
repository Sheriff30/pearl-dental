# Pearl Dental

A dental clinic's website where you press the tooth that hurts, see what it probably needs and what it costs, and book the first free dentist. In Arabic and English.

**Live URL:** https://pearl-dental-xi.vercel.app

A demo project: the clinic, its doctors, prices and address are made up.

## What it does

- **The mouth:** 32 teeth to press, by mouse, touch or keyboard. Pick a complaint and get the likely treatment, its price and the first real free time
- **Prices:** tick treatments and the bill adds itself up
- **Booking:** service, dentist, day and time on one page, with no account needed. The appointment downloads to any calendar
- **My appointments:** move or cancel up to two hours before. What was booked as a guest joins the account at the next sign-in
- **The clinic's desk:** the day by dentist, confirming visits, days off and working hours. Visitors try it on made-up patients

## How it is built

- React 19, TypeScript, Vite+, Tailwind CSS 4, TanStack Query
- Supabase: Postgres, Row Level Security, Auth
- Free times, prices and every change are worked out in Postgres functions. Two people can't book the same dentist at the same time: an exclusion constraint refuses the second
- Works from right to left and left to right, with a keyboard, and with reduced motion

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase URL and publishable key
pnpm dev
```

Apply `supabase/migrations` to a Supabase project and expose the `clinic` schema in its API settings. To open the real desk, add your user's id to `clinic.staff`.

Photos from [Unsplash](https://unsplash.com). Typefaces: Lalezar and Readex Pro.
