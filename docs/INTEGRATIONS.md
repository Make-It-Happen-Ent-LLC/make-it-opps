# Integrations

All secrets belong in ChatGPT Sites settings. Never commit or paste real secrets into the package.

## Firecrawl prospect research

Install the Firecrawl Vercel Marketplace integration for the intended project and environment.
It provides the server-only `FIRECRAWL_API_KEY`. The sales-only lead finder adds DJ request
terms to an event and location search. It puts snippets with possible request language first;
this keyword match is not proof of demand, recency, or availability. Results include source
links, not verified contacts or saved CRM leads. Search terms are sent to Firecrawl; do not
enter private client information. Staff must verify the source, date, location, relevance,
contact details, applicable outreach rules and opt-out preferences before contacting anyone.
Drafts open in the user's mail app and are not sent or recorded by the application.

The back-office Eve `find_businesses` tool uses the same search adapter and sales permission.
Eve remains independently disabled until its existing security and provider release gates pass.

## Resend

Environment:

```text
RESEND_API_KEY
RESEND_FROM_EMAIL
INQUIRY_NOTIFICATION_EMAIL
```

Included flows:

- visitor inquiry receipt;
- internal lead notification;
- portal invitation.

The code returns explicit `disabled`, `sent`, or `failed` delivery status so a missing provider does not silently appear successful.

## Calendar

### Private ICS subscription

```text
CALENDAR_FEED_TOKEN
```

Subscribe to:

```text
https://<site>/api/calendar/ics?token=<token>
```

The feed includes D1 calendar records but never exposes a private third-party calendar directly.

### Write-through webhook

```text
GOOGLE_CALENDAR_WEBHOOK_URL
GOOGLE_CALENDAR_WEBHOOK_SECRET
```

The adapter posts `create`, `update`, or `delete` plus the internal event record to a controlled Google Apps Script, n8n, Make, Zapier, or custom endpoint. The external ID can be written back to D1.

## Contracts

```text
CONTRACT_WEBHOOK_SECRET
```

Use a real e-sign provider rather than building a legally significant signature engine inside the Site. Store provider ID, signer roles, status timestamps, final private-document key, proposal version, and audit events.

## External payments

```text
STRIPE_WEBHOOK_SECRET
```

The included Stripe endpoint is for verified reconciliation only. The Site stores:

- proposal totals;
- deposit/final-payment schedules;
- due dates;
- pending/processing/paid/refunded state;
- provider session/reference metadata;
- webhook audit history.

Actual payment collection must happen through an approved third-party hosted processor or external payment link. Do not add raw card fields or secret-key checkout creation to the public Site.

## R2 private files

The `FILES` binding is declared in `.openai/hosting.json`. Upload metadata is stored in D1. Downloads validate staff or client membership before reading the R2 object.

## Public URL

```text
PUBLIC_SITE_URL
```

Set this before launch so sitemap URLs, portal invitations, and generated links use the real host.
