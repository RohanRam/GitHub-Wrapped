# Architecture

## Request path

1. React redirects the visitor to `/auth/github`.
2. Express creates an OAuth state value and redirects to GitHub.
3. The callback validates state, exchanges the code, retrieves the authenticated profile, encrypts the token and stores the user.
4. Express stores the user ID in an HTTP-only Mongo-backed session cookie.
5. The user requests `/api/recaps/:year/generate`.
6. The API decrypts the token in memory, queries GitHub GraphQL and REST, normalizes the result and calculates metrics.
7. The aggregate recap is stored in MongoDB. The token is never returned to the browser.
8. Public recap routes only return data after the owner explicitly publishes.

## Service boundaries

- `client`: presentation and interaction only; no GitHub secrets.
- `server`: OAuth, session, GitHub API access, analytics orchestration and persistence.
- `worker`: optional BullMQ processing foundation. Queue messages should contain user IDs and year only, never tokens.

## Production scaling

Before moving generation to BullMQ, add a job-status model/endpoint and enqueue `{ userId, year }` only. The worker already loads the encrypted token from MongoDB. Do not place decrypted tokens in Redis job payloads. Add per-user generation locks and a queue rate limiter to avoid GitHub secondary limits.

## Trust boundaries

- Browser: untrusted; session cookie is HTTP-only.
- GitHub: external API; handle rate limits, partial responses and revoked tokens.
- MongoDB: stores encrypted OAuth credentials and aggregate recaps.
- Redis: queue metadata only.
- AI provider: receives only aggregate statistics, never repository contents or access tokens.
