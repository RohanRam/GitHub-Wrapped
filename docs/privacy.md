# Privacy model

- Recaps are private until the user publishes them.
- GitHub OAuth token material is encrypted in MongoDB using AES-256-GCM.
- The browser receives a session cookie, never the GitHub access token.
- The default OAuth permission is `read:user`; no repository write scope is requested.
- Public recap pages expose only the account's public profile fields and aggregate recap analytics.
- The service does not fetch or store source code.
- Optional AI review receives aggregate metric summaries only.
- Account deletion removes the user's stored profile/token record and generated recap documents. Session records expire or are invalidated by logout.

For production, add a formal privacy policy, data retention schedule, OAuth token revocation on disconnect, security monitoring, and a user-facing data export before opening registration broadly.
