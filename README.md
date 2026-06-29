This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Install dependencies and run the development server with Bun 1.3.14 or newer:

```bash
bun install --frozen-lockfile
bun run dev
```

Bun is the project's package manager and its development, build, and production runtime. A separate Node.js installation is not required.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Configuration

All API requests use `API_BASE_URL`. PDF report generation uses `PDF_MAKER_BASE_URL`.

## Telemetry Configuration

Set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` to enable PostHog analytics, error tracking, production session replay, and server logs. Leave it empty to disable telemetry. The token must be supplied at both application build time and server runtime; deployment wiring is documented in `DEPLOY.md`.

Route definitions live under `src/app/`; rendered page and shell UI lives under `src/views/`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
