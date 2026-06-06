# 📋 Leave Approval System

A free, serverless leave approval system built with Google Forms, Google Sheets, Gmail, and Apps Script. No backend, no hosting, no cost.

---

## How it works

1. **Employee** fills out a Google Form
2. **Google Sheet** automatically logs the request
3. **Apps Script** emails the manager with Approve / Reject links
4. **Manager** clicks a link in their email
5. **Sheet status** updates to Approved / Rejected
6. **Employee** receives an email with the result

---

## Tech Stack

| Tool             | Purpose                        | Cost |
|------------------|-------------------------------|------|
| Google Forms     | Leave request input            | Free |
| Google Sheets    | Data storage                   | Free |
| Gmail            | Email notifications            | Free |
| Google Apps Script | Automation & logic           | Free |

---

## Setup Guide

### Step 1 — Create the Google Form

Create a new Google Form with fields in this exact order:

1. Employee Name *(Short answer)*
2. Employee Email *(Short answer)*
3. Manager Email *(Short answer)*
4. Leave Type *(Multiple choice: Annual, Sick, Emergency, Other)*
5. Start Date *(Date)*
6. End Date *(Date)*
7. Reason *(Paragraph)*

See [`setup/form-fields.md`](setup/form-fields.md) for detailed column mapping.

---

### Step 2 — Link Form to Google Sheet

1. In the Form → click **Responses** tab
2. Click the **Google Sheets icon** → Create new spreadsheet
3. Rename the sheet tab to `Form_Responses`
4. Add two columns manually at the end: **Status** and **Comments**

---

### Step 3 — Add the Script

1. In the Sheet → **Extensions → Apps Script**
2. Delete any existing code
3. Copy the contents of [`Code.gs`](Code.gs) and paste it
4. Copy the contents of [`appsscript.json`](appsscript.json) into the manifest
   *(Project Settings → check "Show appsscript.json manifest")*

---

### Step 4 — Update the 3 constants

```javascript
const SHEET_NAME     = "Form_Responses";       // must match your tab name
const SPREADSHEET_ID = "your_spreadsheet_id";  // from Sheet URL → /d/THIS/edit
const WEB_APP_URL    = "your_web_app_url";      // from Step 5 below
```

---

### Step 5 — Deploy as Web App

1. Click **Deploy → New deployment**
2. Type: **Web app**
3. Execute as: **Me**
4. Who has access: **Anyone**
5. Click **Deploy** → copy the Web App URL
6. Paste the URL into `WEB_APP_URL` in the script
7. Save and **redeploy** (Deploy → Manage deployments → edit → New version → Deploy)

---

### Step 6 — Add the Form Submit Trigger

1. In Apps Script → click **Triggers** (clock icon, left sidebar)
2. Click **Add Trigger**
3. Set:
   - Function: `onFormSubmit`
   - Event source: From spreadsheet
   - Event type: On form submit
4. Click **Save** and authorize when prompted

---

### Step 7 — Test

Run the `testManually` function in Apps Script to verify emails are sending correctly before going live.

---

## File Structure

```
leave-approval-system/
├── README.md              ← this file
├── Code.gs                ← main Apps Script logic
├── appsscript.json        ← project manifest & OAuth scopes
└── setup/
    └── form-fields.md     ← form field order & column mapping
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Manager email not received | Check Executions log in Apps Script for errors |
| Status not updating | Make sure SPREADSHEET_ID is correct |
| Employee email not received | Redeploy web app as a new version after any code change |
| "Unknown error" on run | Re-authorize via Run → any function → Allow permissions |
| Wrong data in email | Check column indices match your sheet order in `form-fields.md` |

---

## License

MIT — free to use and modify.
