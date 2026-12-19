# API reference

Base URL in local development: `http://localhost:4000`.

All authenticated endpoints use the HTTP-only `gw.sid` session cookie.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | No | Health check |
| GET | `/auth/github` | No | Begin GitHub OAuth |
| GET | `/auth/github/callback` | OAuth state | Complete OAuth |
| POST | `/auth/logout` | Session | End current session |
| GET | `/api/me` | Yes | Current safe profile |
| POST | `/api/recaps/:year/generate` | Yes | Generate or refresh recap |
| GET | `/api/recaps/:year` | Yes | Read own recap |
| PATCH | `/api/recaps/:year/visibility` | Yes | Publish/unpublish recap |
| GET | `/api/public/:username/:year` | No | Read an explicitly published recap |
| DELETE | `/api/account` | Yes | Revoke token (best effort) and delete stored account data |

## Error response

```json
{ "error": "Human-readable error message" }
```

## Visibility request

```json
{ "isPublic": true }
```

Only `isPublic` is accepted. A recap remains private by default.
