# RN Creative

Portfolio site and admin portal for RN Creative (Randy Nene, UX/UI designer and front-end developer).

- **Public site:** Home, Work, case studies, About and Contact.
- **Admin portal** at `/admin`: manage projects and images, and read messages from the contact forms.

Built with Astro, Tailwind CSS, shadcn/ui and Supabase.

## Run locally

```sh
npm install
npm run dev
```

Then open http://localhost:4321.

## Setup

Connecting Supabase (database, login and image storage) is explained in [SETUP.md](SETUP.md).

## Editing site details

Your name, email, location, social links and past roles live in `src/data/site.ts`.
Leave a field empty to hide it on the site.
