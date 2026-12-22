# Contact form leads

Every enquiry sent from the contact form is saved before the visitor is told "Got it".

## How it works

1. The visitor presses **Send to Nico**. The page sends the enquiry to `POST /api/lead` (code: `worker/leads.ts`).
2. The Worker checks it is a person, not a bot (see "Spam protection"), then saves it in the private Cloudflare D1 database **neikoli-leads**.
3. The Worker emails the enquiry to neikolidev@gmail.com. Pressing reply in Gmail answers the visitor directly.
4. Only after step 2 succeeds does the page show "Got it". If saving fails (offline, timeout, server error), the page falls back to the old way: the visitor's email app opens with the message written out, with WhatsApp and copy as backups.

If the email in step 3 fails, the lead is still saved, and the reason is written in its `notify_error` column.

## One-time setup (Cloudflare dashboard)

The email in step 3 needs two things switched on once. Until they are, leads are still saved, they just do not arrive by email.

1. **Onboard neikoli.com for sending.** Cloudflare dashboard > Compute & AI > Email Service > Onboard Domain > neikoli.com. Accept the DNS records it adds (SPF and DKIM).
2. **Verify neikolidev@gmail.com.** Email Service > Destination addresses > Add > neikolidev@gmail.com, then click the link in the email Cloudflare sends there.

The free Workers plan can email verified addresses only, which is all this needs.

## Reading leads

Cloudflare dashboard > Storage & databases > D1 > neikoli-leads > Console:

```sql
SELECT id, created_at, first_name, company, email, phone, intents, message, status, notified, notify_error
FROM leads ORDER BY id DESC;
```

Mark one as answered: `UPDATE leads SET status = 'replied' WHERE id = 12;`

## Spam protection

- Only neikoli.com (and local dev) can post to `/api/lead`.
- A hidden "website" field that people never see. Bots fill it and get a fake "ok"; nothing is saved.
- A form sent under 3 seconds after the page opened is refused (the visitor falls back to email).
- At most 5 enquiries per visitor per hour (the IP address is stored only as a salted hash).
- Messages with more than 3 links are saved with status `review` and not emailed.

## Privacy

The table holds customers' names, emails and phone numbers. D1 has no public URL: only this Worker and the Cloudflare account can read it. No page or API on the site returns leads.

## Changing the table

Add a new file in `migrations/` (for example `0002_add_budget.sql`) and run it once:
`npx wrangler d1 migrations apply neikoli-leads --remote`. The first table was created by hand from `0001_leads.sql`, which uses `IF NOT EXISTS`, so running all migrations is safe.

## The Assistant

`/api/lead` already accepts `source: "assistant"`. The Assistant's handoff still opens email/WhatsApp; wiring it to save here is a small follow-up.
