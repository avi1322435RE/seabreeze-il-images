# Lead backend – Google Apps Script

Saves every website enquiry to a private Google Sheet and e-mails the owner.

## Setup (owner, ~15 minutes, once)
1. Google Drive → New → Google Sheets. Name it `OHAYON BAKU – Leads`.
2. In the sheet: Extensions → Apps Script. Delete the sample code and paste all of `Code.gs`. Save.
3. Choose the function `testSetup` and press Run. Approve the permissions (Google shows "unverified app" for your own script: Advanced → Go to project). You should get a test e-mail and a `Leads` tab.
4. Deploy → New deployment → type "Web app". Execute as: **Me**. Who has access: **Anyone**. Deploy.
5. Copy the Web app URL (ends with `/exec`) and send it to Claude. It goes into `LEAD_ENDPOINT` in `assets/js/lead.js`.

## How it is protected
- Hidden honeypot field, minimum fill time, allowed-host check, length limits, formula-injection guard.
- Rate limits: 3 per phone per hour, 30 site-wide per 10 minutes.
- The site shows "received" only when the script answers `{"ok":true}` after the row is written and confirmed.
- The response never contains the visitor's details. The sheet is private to the owner's Google account.
- The browser sends JSON as `text/plain`, a "simple" request, so there is no CORS preflight. Apps Script answers through a Google redirect that allows any origin, and the site reads only `ok` and `id`.

## Updating the script later
Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy. The URL stays the same.
