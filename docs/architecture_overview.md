🧱 Architecture Overview
1️⃣ React SPA

Built and uploaded to Supabase Storage (acts as your CDN / static hosting).

Each partner’s branding/theme configuration is fetched dynamically at runtime.

SPA calls backend APIs for:

Session fetch

Account linking / payment steps

Final submission

The SPA will be served from:

https://<project-id>.supabase.co/storage/v1/object/public/cb-embed/<version>/index.html

2️⃣ Express Backend (API-only)

The backend now only exposes APIs:

/api/intent → Creates the flow intent and returns redirect URL (to SPA on Supabase)

/api/session/:id → Returns branding/theme/session data

/api/intent/:id/complete → Called by SPA after user completes the flow

/api/webhooks → For outbound fintech notifications

/api/assets/signed-url → For partner uploads of branding assets to Supabase

🌐 Runtime Flow
+------------------------+             +-------------------------+
| Fintech App (Partner)  |             | CB Platform Backend     |
|------------------------|             | (Express API only)      |
| 1. POST /intent        |  ---------> | Validates partner,      |
|    {type, customerId}  |             | creates session, returns|
|                        |             | redirect URL to SPA     |
+------------------------+             +-------------------------+
            |
            | Redirect URL
            v
+------------------------+             +-------------------------+
| React SPA on Supabase  |  <--------> | Backend APIs:           |
| (public read)          |             |  /api/session/:id       |
| Fetches theme, shows   |             |  /api/intent/:id/complete|
| embeddable UI          |             +-------------------------+
|                        |
| 4. Calls /complete     |
+------------------------+
            |
            v
+------------------------+
| Fintech Backend        |
| Receives webhook       |
+------------------------+
